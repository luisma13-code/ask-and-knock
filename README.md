# Apologetics Hub (working name)

A free website where someone types a hard question about Christianity and finds a short answer plus a few trusted, human-reviewed resources (articles, videos, podcasts, books) from named ministries, with links to the originals.

**Question first, curated, credited, linked out.**

- Design and milestones: [docs/PLAN.md](docs/PLAN.md)
- Brief for AI assistants: [AGENTS.md](AGENTS.md)
- Your notes: [docs/learning-log.md](docs/learning-log.md), [docs/ideas.md](docs/ideas.md)

## What's in the repo today

v1 is being built in phases (see [docs/V1-PLAN.md](docs/V1-PLAN.md)). Phase 1 is done:

- Content lives in plain YAML files in [`content/`](content/), one file per question, checked against a schema. No database is needed to run or deploy the site.
- 10 questions with draft answers and 51 real resources from named ministries and YouTube apologists (CrossExamined, Give Me An Answer, GodLogic and others). Answers show "Not yet reviewed" until a reviewer's name is in the file.
- Home, question and search pages, rendered as static pages at build time. Search tolerates typos.
- Unit, content and end-to-end tests, plus a GitHub Actions CI workflow.

The earlier database version (Supabase, Drizzle, row-level security) is parked for v2. It's still in `src/server/db`, `drizzle/` and `supabase/`, and the git tag `v0-db-prototype` marks it.

## Run it locally

You need **Node 24+**. That's all for v1.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the site and open http://localhost:3000:

   ```bash
   npm run dev
   ```

Edit any file in `content/` and refresh the page to see the change.

## Content files

```text
content/
  _schema.yaml            generated field reference (don't edit by hand)
  questions/<slug>.yaml   one question: answer, sources, verses, resources
  passages/<slug>.yaml    "Read in context" pages (phase 3)
  books/<book>.yaml       study notes for each Bible book (phase 2)
```

- The file name must match its `slug`.
- `status: published` shows the file on the site; `draft` hides it.
- `reviewed_by: ""` shows "Not yet reviewed" on the answer.
- Resources show in file order within their section (`start_here`, `go_deeper`, `objection`, `other_view`), with exactly one `start_here`.
- Run `npm run content:check` after editing. It lists any problem with the file and field.

The schema itself is in `src/content/schema.ts`. If you change it, run `npm run content:schema` to regenerate `content/_schema.yaml`. With the VS Code **YAML** extension (Red Hat), the first line of each file points the editor at that schema for autocomplete. A full "how to add a question" guide and the v2 roadmap come in phase 5.

## Commands

| Command                  | What it does                                                    |
| ------------------------ | --------------------------------------------------------------- |
| `npm run dev`            | Start the dev server on http://localhost:3000                   |
| `npm run build`          | Production build                                                |
| `npm run lint`           | ESLint                                                          |
| `npm run typecheck`      | TypeScript, no output files                                     |
| `npm run format`         | Prettier (`format:check` only checks)                           |
| `npm test`               | Vitest unit, service and content tests                          |
| `npm run e2e`            | Playwright end-to-end tests (starts the dev server for you)     |
| `npm run content:check`  | Validate every file in `content/` (`-- --strict` before launch) |
| `npm run content:schema` | Regenerate `content/_schema.yaml` from the Zod schema           |
| `npm run db:start`       | v2 only: start local Supabase in Docker                         |
| `npm run db:stop`        | Stop it                                                         |
| `npm run db:generate`    | Create a new migration after editing `src/server/db/schema.ts`  |
| `npm run db:migrate`     | Apply pending migrations                                        |
| `npm run db:seed`        | v2 only: load `content/` into the local database                |
| `npm run db:reset`       | Wipe the local database, migrate, and seed                      |

The first time you run `npm run e2e`, download the test browser once:

```bash
npx playwright install chromium
```

## The parked database (v2)

v2 adds logins and editor, reviewer and admin roles, which bring the database back. You don't need any of this for v1. To try it, you need Docker Desktop and the Supabase CLI (`brew install supabase/tap/supabase`); copy `.env.example` to `.env.local`, then run `npm run db:start` and `npm run db:reset`, which loads the `content/` files into the database. This project's local Supabase uses ports 55321 and 55322.

To change the database schema: edit `src/server/db/schema.ts`, run `npm run db:generate`, read the SQL it writes in `drizzle/`, then `npm run db:migrate`. RLS policies and functions are hand-written migrations, like `drizzle/0002_rls.sql`.

## Project layout

```text
content/                   the site's content, one YAML file per entity
src/app/                   routes
src/content/               Zod schemas, categories, content rules
src/server/content/        reads and validates content/ (ContentSource)
src/server/services/       what pages call; the only place that reads content
src/server/db/             v2: database schema, client, seed
src/components/            shared UI (shadcn components live in ui/)
src/lib/                   pure helpers
scripts/                   content:check and content:schema
drizzle/, supabase/        v2: migrations and local Supabase settings
tests/unit, tests/e2e      Vitest and Playwright tests
docs/                      plans, learning log, ideas
```

## Next steps

Phase 2 of [docs/V1-PLAN.md](docs/V1-PLAN.md#7-implementation-phases): import the Berean Standard Bible and build the Read the Bible pages.
