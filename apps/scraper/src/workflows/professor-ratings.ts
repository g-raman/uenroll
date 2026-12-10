import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import { replaceProfessorRatings } from "@repo/db/queries";
import type { ProfessorRating } from "@repo/db/types";
import { fetchProfessorRatings } from "../scrape/professor-ratings.js";
import { defaultConfig } from "../utils/constants.js";
import { createDb } from "../utils/db.js";

export class ProfessorRatingsWorkflow extends WorkflowEntrypoint<Env, void> {
  override async run(event: WorkflowEvent<void>, step: WorkflowStep) {
    const ratings = new Map<number, ProfessorRating>();
    const cursors = new Set<string>();
    let cursor: string | null = null;
    let expectedCount: number | undefined;

    do {
      const page = await step.do(
        `professors-page-${cursors.size + 1}`,
        defaultConfig,
        async () => {
          const result = await fetchProfessorRatings(cursor);
          if (result.isErr()) throw result.error;
          return result.value;
        },
      );
      expectedCount ??= page.resultCount;
      if (expectedCount !== page.resultCount)
        throw new Error("Professor result count changed during refresh");
      for (const rating of page.ratings) ratings.set(rating.profileId, rating);
      cursor = page.nextCursor;
      if (cursor !== null) {
        if (cursors.has(cursor)) throw new Error("Repeated professor cursor");
        cursors.add(cursor);
      }
    } while (cursor !== null);

    if (ratings.size !== expectedCount) {
      throw new Error(
        `Expected ${expectedCount} professor profiles, received ${ratings.size}`,
      );
    }
    return step.do("publish-professor-ratings", defaultConfig, async () => {
      const result = await replaceProfessorRatings(
        [...ratings.values()],
        event.timestamp,
        createDb(this.env),
      );
      if (result.isErr()) throw result.error;
      return { profiles: ratings.size, published: result.value };
    });
  }
}
