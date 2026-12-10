# 🏛️ uEnroll

A modern, open-source schedule builder for uOttawa.

[Check it out here](https://uenroll.ca)

# Local Setup

> [!NOTE]
> You will need [bun](https://bun.com/) (v1.3.x), and [Docker](https://www.docker.com/) (latest) installed.
> Package builds use Node.js 22.18+ on the Node 22 release line, as specified by tsup.
> Optional: Install `turbo` and `wrangler` globally via `bun`

## Initialize

### Clone Repo

```bash
git clone https://github.com/g-raman/uenroll.git
```

### Install dependencies

```bash
cd uenroll
```

```bash
bun install
```

Build dependencies

```bash
bun run build
```

The workspace catalog installs TypeScript 7 as `@typescript/native` for the
`tsc` CLI and keeps the TypeScript 6 compiler API available as `typescript`
for ESLint and tsup.

## Setup Database

Run Postgres instance locally

> [!WARNING]
> Make sure the docker engine is running.

```bash
bun run db:up
```

Seed database

```bash
bun run db:seed
```

Running this command populates the database with seed data.

See the [Populate with real data](#populate-with-real-data) section if you want more/better data.

Or alternatively see the [Request seed file](#request-seed-file) section.

## Setup webapp

```bash
bun run dev:web
```

# Advanced Setup

## Database viewer

You can use the drizzle client (Recommended) to view the database and run SQL queries.
You can also use any database client that supports PostgreSQL of your choice (Beekeeper Studio, DBeaver, pgadmin, etc.)

```bash
bun run db:studio
```

You can now open `http://local.drizzle.studio` in your web browser of choice.

> [!CAUTION]
> Safari/Brave/MacOS users, access via a browser to localhost is denied by default.
> You need to create self signed certificate and drizzle studio should work.
> For brave you also need to disable shields for the website.

```bash
brew install mkcert
mkcert -install
```

Restart your studio and you should be able to view it now.

## Populate with real data

> [!CAUTION]
> The dev mode for cloudflare workflows is a little janky. You will see a lot of errors on the screen.
> It's fine to ignore these, the scraper should pick up most of the course catalogue.
> There are some issues around concurrency so some courses will be missing.
> Refer to the [Request seed file](#request-seed-file) section for accurate data.

If you'd like to see actual data from the uOttawa public course registry.

You can run the scraper against your local database instance.

You can run the following commands (assuming database is running):

```bash
bun run dev:scraper
```

The default port for triggering cron jobs is 8787.

If there's no port conflicts, run the following command to trigger the scraper.

```bash
curl http://localhost:8787/cdn-cgi/handler/scheduled
```

Depending on network bottlenecks, the scraping should be done within 5-10 minutes.

> [!CAUTION]
> The postgres instance running inside docker doesn't persist data to your disk.
> If you want to populate your local database with real data.
> Modify the `compose.yml` file to persist data to disk so you don't have to keep running the scraper.

## Request seed file

If you don't want to wait for the scraper to run. You can request the `seed.sql` file from me.

Send me an [e-mail](mailto:gr.gupta.raman@gmail.com).

Install postgresql via your package manager or from the [website](https://www.postgresql.org/).
Install version 18. We're gonna use the `psql` utility to dump the contents of the file into the local db.

```bash
psql 'postgresql://postgres:postgres@localhost:5432/postgres' < seed.sql
```

## Production scraper rollout

Pull requests run CI validation. After CI passes for a push to `main`, GitHub Actions applies pending Drizzle migrations and then deploys the `uenroll-scraper` Worker using Wrangler's `prod` environment. One rollout holds the lock across both steps. When a queued run acquires the lock, it skips production changes if its commit has been superseded.

In GitHub **Settings → Environments → Production**, allow deployments from `main` and configure these environment secrets.

| Secret                  | Required value                                                                                                                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | Production Postgres connection URL reachable from the GitHub runner, with privileges to apply the migrations and maintain Drizzle's migration journal. Use the same database as the scraper's production Hyperdrive binding. |
| `CLOUDFLARE_ACCOUNT_ID` | ID of the Cloudflare account that owns the production Worker and its bindings.                                                                                                                                               |
| `CLOUDFLARE_API_TOKEN`  | Token scoped to that account with permission to deploy the Worker, its cron triggers and Workflows, and use the configured Hyperdrive binding.                                                                               |

If a migration fails, deployment stops. Correct the cause and use **Actions → CI → Re-run failed jobs** on the current `main` push. If only deployment failed, the same retry checks the migration journal, skips already-applied migrations and retries Wrangler. If the fix requires a code change, merge it to start a new rollout. Keep migrations compatible with the running Worker because the database can advance before a deployment succeeds.
