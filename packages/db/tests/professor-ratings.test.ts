import { afterAll, beforeAll, beforeEach, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { replaceProfessorRatings } from "../src/queries";
import * as schema from "../src/schema";

// The integration test runs directly under Bun, outside Turbo.
// eslint-disable-next-line turbo/no-undeclared-env-vars
const url = process.env.TEST_DATABASE_URL;
if (!url)
  throw new Error("Set TEST_DATABASE_URL to a local PostgreSQL test database");
const namespace = "ratings_test_" + crypto.randomUUID().replaceAll("-", "");
const client = postgres(url, { connection: { search_path: namespace } });
const db = drizzle(client, { schema, casing: "snake_case" });
const earlier = new Date("2026-01-01T00:00:00Z");
const later = new Date("2026-01-02T00:00:00Z");

function rating(profileId: number) {
  return {
    profileId,
    name: "Same name",
    averageScore: 4,
    ratingCount: profileId,
  };
}

beforeAll(async () => {
  await client`CREATE SCHEMA ${client(namespace)}`;
  const migration = await readFile(
    new URL("../drizzle/0005_professor_ratings.sql", import.meta.url),
    "utf8",
  );
  await client.unsafe(migration);
});

beforeEach(async () => {
  await db.delete(schema.professorRatingsTable);
});

afterAll(async () => {
  try {
    await client`DROP SCHEMA IF EXISTS ${client(namespace)} CASCADE`;
  } finally {
    await client.end();
  }
});

async function expectSnapshot(ids: number[], refreshStartedAt: Date) {
  const rows = await db
    .select()
    .from(schema.professorRatingsTable)
    .orderBy(schema.professorRatingsTable.profileId);
  expect(rows).toEqual(ids.map(id => ({ ...rating(id), refreshStartedAt })));
}

test.each([
  ["equal timestamp", later],
  ["older timestamp", earlier],
] as const)(
  "preserves the current snapshot for an %s",
  async (_, timestamp) => {
    const first = await replaceProfessorRatings(
      [rating(1), rating(2)],
      later,
      db,
    );
    expect(first._unsafeUnwrap()).toBe(true);
    const replay = await replaceProfessorRatings([rating(3)], timestamp, db);
    expect(replay._unsafeUnwrap()).toBe(false);
    await expectSnapshot([1, 2], later);
  },
);

test("competing publishers leave the newer complete snapshot", async () => {
  // Queue both real transactions at the publication lock before letting either proceed.
  const blocker = await client.reserve();
  await blocker`BEGIN`;
  await blocker`LOCK TABLE professor_ratings IN SHARE ROW EXCLUSIVE MODE`;
  const publishers = Promise.all([
    replaceProfessorRatings([rating(1)], earlier, db),
    replaceProfessorRatings([rating(2), rating(3)], later, db),
  ]);
  let waiting = 0;
  try {
    const deadline = Date.now() + 3000;
    while (Date.now() < deadline) {
      const [row] = await blocker`SELECT count(*)::int AS waiting FROM pg_locks
        WHERE relation = 'professor_ratings'::regclass AND NOT granted`;
      waiting = row!.waiting;
      if (waiting === 2) break;
      await Bun.sleep(10);
    }
  } finally {
    await blocker`ROLLBACK`;
    blocker.release();
  }
  const [older, newer] = await publishers;
  expect(waiting).toBe(2);
  expect(older.isOk()).toBe(true);
  expect(newer._unsafeUnwrap()).toBe(true);
  await expectSnapshot([2, 3], later);
});

test("a duplicate ID in the second batch rolls back the entire replacement", async () => {
  const first = await replaceProfessorRatings(
    [rating(900), rating(901)],
    earlier,
    db,
  );
  expect(first._unsafeUnwrap()).toBe(true);
  const replacement = Array.from({ length: 500 }, (_, i) => rating(i + 1));
  replacement.push(rating(1));
  const result = await replaceProfessorRatings(replacement, later, db);
  expect(result.isErr()).toBe(true);
  await expectSnapshot([900, 901], earlier);
});
