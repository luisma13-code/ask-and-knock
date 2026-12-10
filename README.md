# Apologetics Hub (working name)

A free website where someone types a hard question about Christianity and finds a short answer plus a few trusted, human-reviewed resources (articles, videos, podcasts, books) from named ministries, with links to the originals.

**Question first, curated, credited, linked out.**

- Design and milestones: [docs/PLAN.md](docs/PLAN.md)
- Brief for AI assistants: [AGENTS.md](AGENTS.md)
- Your notes: [docs/learning-log.md](docs/learning-log.md), [docs/ideas.md](docs/ideas.md)

## What's in the repo today

The walking skeleton and most of the data layer (milestones M1 and M2):

- Next.js 16 app (TypeScript strict, Tailwind, shadcn/ui) with a home page that lists questions from the database and a basic question page grouped into Start here / Go deeper / Common objections / Other perspectives.
- The full MVP database schema in Drizzle, migrations, and row-level security policies.
- A seed with the 10 launch questions and 51 real resources from named ministries and YouTube apologists (`src/server/db/seed-data.ts`), plus draft short answers. Answers show a "Draft · not yet reviewed" label until a reviewer approves them, and the resources also still need reviewer approval.
- Unit, service and end-to-end tests, plus a GitHub Actions CI workflow.

## Run it locally

You need **Node 24+**, **Docker Desktop** (running), and the **Supabase CLI** (`brew install supabase/tap/supabase`).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local env file:

   ```bash
   cp .env.example .env.local
   ```

3. Start the local database (first run downloads Docker images and takes a few minutes):

   ```bash
   npm run db:start
   ```

4. Create the tables and load the sample data:

   ```bash
   npm run db:reset
   ```

5. Start the site and open http://localhost:3000:

   ```bash
   npm run dev
   ```

When you're done for the day, `npm run db:stop` shuts the database down.

> This project's local Supabase uses ports **55321** (API) and **55322** (database), not the usual 543xx, so it can run next to another local Supabase project.

## Commands

| Command               | What it does                                                        |
| --------------------- | ------------------------------------------------------------------- |
| `npm run dev`         | Start the dev server on http://localhost:3000                       |
| `npm run build`       | Production build                                                    |
| `npm run lint`        | ESLint                                                              |
| `npm run typecheck`   | TypeScript, no output files                                         |
| `npm run format`      | Prettier (`format:check` only checks)                               |
| `npm test`            | Vitest unit + service tests (service tests need the local database) |
| `npm run e2e`         | Playwright end-to-end tests (starts the dev server for you)         |
| `npm run db:start`    | Start local Supabase in Docker                                      |
| `npm run db:stop`     | Stop it                                                             |
| `npm run db:generate` | Create a new migration after editing `src/server/db/schema.ts`      |
| `npm run db:migrate`  | Apply pending migrations                                            |
| `npm run db:seed`     | Reload sample data (local databases only)                           |
| `npm run db:reset`    | Wipe the local database, migrate, and seed                          |

The first time you run `npm run e2e`, download the test browser once:

```bash
npx playwright install chromium
```

## Changing the database

1. Edit `src/server/db/schema.ts`.
2. Run `npm run db:generate` and read the SQL it writes in `drizzle/`.
3. Run `npm run db:migrate`.
4. For things Drizzle can't express (RLS policies, functions), create an empty migration with `npx drizzle-kit generate --custom --name=<what>` and write the SQL by hand, like `drizzle/0002_rls.sql`.

## Project layout

```text
src/app/                   routes: (public) pages now; admin, api/v1, api/cron later
src/server/db/             schema.ts, client.ts (getDb), seed.ts
src/server/services/       the only place that talks to the database
src/components/            shared UI (shadcn components live in ui/)
src/lib/                   Zod schemas and pure helpers
drizzle/                   SQL migrations
supabase/config.toml       local Supabase settings
tests/unit, tests/e2e      Vitest and Playwright tests
docs/                      plan, learning log, ideas
```

## Next steps

See the milestone list in [docs/PLAN.md](docs/PLAN.md#8-milestones). The immediate ones: push to a new GitHub repo, create a hosted Supabase project, and deploy to Vercel behind a password to finish M1.
