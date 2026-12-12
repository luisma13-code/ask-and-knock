# Ask & Knock (formerly Apologetics Hub): design and implementation plan

Nov 25, 2026 · Luis (editor and tech lead)

> **Historical.** This was the first plan, with a database and human-reviewed resources. [V1-PLAN.md](V1-PLAN.md) replaced it. No minister has reviewed the content yet.

This plan turns the MVP brief into a concrete design for this repository. The MVP brief wins wherever the two disagree. Status markers show what is already in the repo: ✅ done, 🟡 started, ⬜ not started.

## 1. Product in one line

Question first, curated, credited, linked out. A visitor types a hard question about Christianity, reads a short answer written by the editor, and follows a few human-reviewed resources (articles, videos, podcasts, books) back to the ministries that made them.

## 2. Architecture

One Next.js app (App Router, TypeScript strict) on Vercel, backed by Supabase Postgres. Public pages are server-rendered and cached; only the admin screen and the suggest form write data.

```text
Browser ──> Next.js on Vercel
              ├─ (public) pages ─┐
              ├─ admin pages ────┼──> src/server/services/* ──> Drizzle ──> Supabase Postgres
              ├─ api/v1 (JSON) ──┘                                         (RLS, full-text, pg_trgm)
              └─ api/cron (link check, export)  <── Vercel Cron
           Supabase Auth (editor sign-in + MFA)
           Resend (suggest-form email) · Cloudflare Turnstile (spam)
```

**How a request flows (read path).** The visitor opens `/questions/is-the-bible-reliable`. The page component calls `getPublishedQuestionBySlug()` in `src/server/services/questions.ts`. The service runs two Drizzle queries (the question, then its published resources), groups the resources by role with the pure helper `groupByRole()`, and returns plain data. The page renders HTML on the server. In M3 that result is cached with `"use cache"` and revalidated when the editor publishes.

**Next.js 16 specifics to know.** This app was created with Cache Components and Partial Prefetching turned on (`next.config.ts`). In practice:

- Anything that reads request data or the database without `"use cache"` must sit inside `<Suspense>`. The skeleton calls `connection()` so it always reads fresh data; M3 replaces that with `"use cache"` + `cacheTag()` and `revalidateTag()` on publish.
- `params` is a Promise. Await it inside the Suspense boundary.
- Because pages stream, a missing question renders the not-found UI with a `noindex` tag rather than an HTTP 404. That is fine for SEO; if we want a true 404 later, we add `generateStaticParams` and await params outside Suspense.
- Read `node_modules/next/dist/docs/` before trusting older Next.js examples (AGENTS.md tells AI assistants the same).

## 3. Stack

| Layer      | Choice                                                     | Status                                          |
| ---------- | ---------------------------------------------------------- | ----------------------------------------------- |
| App        | Next.js 16 (App Router), React 19, TypeScript strict       | ✅                                              |
| UI         | Tailwind CSS 4, shadcn/ui (Base UI flavour)                | ✅ installed, one Button component              |
| Data       | Supabase Postgres, Drizzle ORM + drizzle-kit migrations    | ✅ local; hosted project not created yet        |
| Auth       | Supabase Auth, editor only, MFA                            | ⬜ M4 (schema and `is_editor()` ready)          |
| Validation | Zod 4                                                      | 🟡 shared schemas in `src/lib/schemas.ts`       |
| Search     | Postgres `tsvector` (generated, weighted) + `pg_trgm`      | 🟡 columns and indexes ready; query in M5       |
| Email/spam | Resend, Cloudflare Turnstile                               | ⬜ M5                                           |
| Jobs       | Vercel Cron                                                | ⬜ M7                                           |
| Tests      | Vitest (unit + service), Playwright (e2e, desktop + phone) | ✅                                              |
| CI         | GitHub Actions: lint, typecheck, format, test, build       | ✅ workflow written; runs once pushed to GitHub |
| Hosting    | Vercel + Supabase free tiers                               | ⬜ M1 deploy step                               |

## 4. Code structure

```text
src/
  app/
    layout.tsx                 site shell (header, footer, skip link)
    (public)/page.tsx          home: search box + question list
    (public)/questions/[slug]/ question page grouped by role
    admin/                     M4: protected editor screens
    api/v1/                    M3+: read-only JSON routes
    api/cron/                  M7: link-check, export
  server/
    db/schema.ts               Drizzle tables, enums, search columns
    db/client.ts               lazy connection pool (getDb)
    db/seed.ts                 local placeholder data
    services/questions.ts      public question reads
    services/resources.ts      public resource reads
    services/search.ts         M5
    services/metadata.ts       M4: Open Graph / YouTube oEmbed fetch
    auth.ts                    M4: editor guard
  components/                  shared UI (site-chrome, shadcn ui/)
  lib/                         zod schemas, pure helpers (question-page.ts)
drizzle/                       SQL migrations (generated + hand-written RLS)
supabase/config.toml           local Supabase (ports moved to 553xx)
tests/unit, tests/e2e
docs/                          this plan, learning log, ideas
```

## 5. Design rules

1. Pages never query the database directly; they call a function in `src/server/services`.
2. Every input is validated with Zod on the server, even from the admin screen.
3. Row-level security: the public can read only `published` rows; writes need the editor role. Services also filter on `status = 'published'`, because the server's `postgres` connection bypasses RLS (defence in depth).
4. Store links and our own summaries, never copies of others' content. Videos use the official YouTube embed.
5. `locale` columns (and a `role` on `profile`) exist from day one.

## 6. Data model

Implemented in `src/server/db/schema.ts`; SQL in `drizzle/0001_init.sql`.

| Table               | Purpose               | Notes                                                                                                  |
| ------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
| `category`          | Topic grouping        | `sort_order`, `locale`                                                                                 |
| `question`          | A question people ask | `short_answer`, `status`, `published_at`, generated `search` (title weight A, answer B), trigram index |
| `organization`      | Ministry or publisher | `permissions_url`, `permission_status` enum                                                            |
| `creator`           | Author or speaker     | belongs to an organization                                                                             |
| `resource`          | One linked item       | `type`, `audience`, `tradition`, `duration_minutes`, `link_fail_count`, generated `search`             |
| `question_resource` | Links the two         | `role` (start_here, go_deeper, objection, other_view), `rank`; at most one start_here per question     |
| `submission`        | Suggest-form entries  | `status` enum                                                                                          |
| `outreach_log`      | Courtesy notes sent   | `sent_at`, `outcome`                                                                                   |
| `profile`           | Editor account        | `user_id` → `auth.users`, `role` (only `editor`)                                                       |

Shared enum `content_status`: `draft → in_review → published` (plus `archived`).

**Row-level security** (`drizzle/0002_rls.sql`): RLS is on for every table. Anonymous and signed-in visitors can read categories, organizations, creators, published questions, published resources with fewer than two failed link checks, and links whose question and resource are both visible. A `public.is_editor()` function gates all writes. There is no anonymous insert on `submission`; the suggest form writes through the server after Turnstile and a rate limit. Verified locally: as the `anon` role, a draft question disappears, its links disappear, and inserts are rejected.

Not yet modelled (on purpose): tags and reading paths (post-MVP phase 1).

## 7. Key flows

1. **Read**: question page → service loads question + published resources grouped by role → cached render (M3).
2. **Search** (M5): `websearch_to_tsquery` against the weighted `search` columns, ranked with `ts_rank`; if fewer than N hits, fall back to `similarity(title, query)` using the trigram indexes, so "ressurection" still finds "Is the resurrection historical?". Questions are listed before resources.
3. **Curate** (M4): editor pastes a URL → server fetches Open Graph or YouTube oEmbed → editor writes the summary and tags → draft → in review → published → `revalidateTag` for the affected question and resource pages.
4. **Maintain** (M7): nightly cron checks each URL; on failure `link_fail_count++`, on success reset to 0; at 2 the resource is hidden by RLS and the services, and listed in an admin report.

## 8. Milestones

Each milestone ends with a demo, its checks, and one thing to be able to explain. Don't start the next one until the current one passes.

### M0: People and setup — 🟡

- ✅ Repo folder with `README.md` and `AGENTS.md` (the handoff brief).
- ⬜ Ask your pastor for a theological reviewer; invite one or two more.
- ⬜ Pick the working name (Elpis Answers, AskApologia, Logia, …) and check it.
- ⬜ Create the GitHub repo and push (`git remote add origin …`).

### M1: Walking skeleton — 🟡

- ✅ Next.js app, TypeScript strict, Tailwind, shadcn/ui, ESLint, Prettier.
- ✅ Local Supabase; a page that reads from the database.
- ✅ GitHub Actions workflow for lint, typecheck, format, tests, build.
- ⬜ Create a hosted Supabase project; set `DATABASE_URL` in Vercel (use the transaction pooler URL).
- ⬜ Deploy to Vercel behind a password (Vercel deployment protection).
- Done when: a push to `main` deploys automatically and CI is green.

### M2: Data layer — 🟡 (mostly done)

- ✅ MVP schema in Drizzle, migrations, RLS policies.
- ✅ `npm run db:reset` rebuilds and seeds (6 categories, 10 questions, 3 sample resources).
- ✅ Question and resource services with tests (12 tests passing).
- ⬜ Run service tests in CI against a Postgres service container (or Supabase CLI in CI).
- ⬜ Do one piece by hand: e.g. write `listQuestionsByCategory()` and its test yourself.

### M3: Public reading pages — ⬜

- Home, question list, question page, resource page with YouTube embed (`youtube-nocookie.com`), About + editorial policy, Credits + takedown, Privacy + terms.
- `"use cache"` + `cacheTag("question:<slug>")` in services; `generateMetadata` and Open Graph tags; mobile-first layout.
- Done when: a seeded question page renders on phone and desktop with a Playwright test (a starter test already exists).

### M4: Admin and curation — ⬜

- Supabase Auth with MFA (TOTP); `src/proxy.ts` (Next 16's replacement for middleware) redirects `/admin` to sign-in; `src/server/auth.ts` `requireEditor()` checks the profile on every server action.
- Paste-a-URL form with `services/metadata.ts` (Open Graph, YouTube oEmbed; timeouts, size limits, only http/https, block private IPs to avoid SSRF).
- Resource and question editors; link resources with role and rank; status workflow; publish revalidates pages.
- Done when: you add and publish a real resource in under 10 minutes, and non-editors are blocked (tested).

### M5: Search and suggest — 🟡 (search done)

- `services/search.ts` as in flow 2; `/search` page (the home form already submits to it).
- Suggest form: Zod (`suggestionInputSchema` exists), Turnstile, rate limit, Resend email, submissions inbox.
- Done when: "ressurection" finds the right question, and spam is blocked (tested).

### M6: Content and outreach — ⬜

- Curate the 10 questions (short answer + about 5 resources each), reviewer approval, courtesy notes logged in `outreach_log`, privacy policy and terms.
- This is the product. Replace every `[Placeholder]` from the seed.

### M7: Hardening and launch — ⬜

- Nightly link checker and weekly export (Vercel Cron, protected by `CRON_SECRET`), sitemap, Search Console, analytics, error monitoring, Lighthouse ≥ 90, remove the password, soft launch, public launch.

### M8: AI-assisted resource discovery — ⬜

AI finds candidate resources; people stay the gatekeepers. This is an editor-only tool, so it doesn't conflict with the MVP rule of "no AI features" on the public site. Start it after M4, when the admin review screens exist; it can run alongside M6 to speed up curation.

1. **Ministry allowlist (chosen by people).** A new `source` table: `organization_id`, `kind` (website, youtube_channel, podcast_feed, book_list), `url`, `active`. The editor and reviewers decide which ministries are trusted; the AI never searches outside this list.
2. **Discovery agent.** A script (and later a scheduled job) that, for each question, calls the Claude API with its web search tool limited to the allowlisted domains (`allowed_domains`). For each candidate it returns a structured object: title, URL, type (article, video, podcast, book), creator, ministry, duration, a draft 40–80 word summary in its own words, suggested section (Start here, Go deeper, Objection, Other view), audience level, and a one-line reason. The server validates it with Zod, follows the URL to confirm it loads (YouTube via oEmbed), normalizes and de-duplicates URLs, and stores only metadata, never the content.
3. **Draft queue.** Suggestions are saved as `resource` rows with `status = 'draft'` plus an `ai_suggestion` row (question, suggested role and rank, reason, model, run id). The admin "Suggestions" inbox lets the editor accept (it moves to `in_review`), edit or reject. Nothing is ever published automatically, and the editor rewrites or approves every summary.
4. **Upkeep.** A weekly job reads allowlisted RSS, YouTube channel feeds and sitemaps for new items and runs them through the same pipeline. The nightly link check from M7 covers broken links.
5. **Guardrails.** Respect robots.txt and rate limits; cap spend per run; log every run (`discovery_run`: started, finished, cost, items found); keep the API key server-side only.

- Done when: running discovery for one question produces 5 or more valid draft suggestions from allowlisted ministries in the admin inbox, and a rejected or unpublished suggestion never appears on the public site (tested).
- Learn: tool use and structured output with an LLM, background jobs, and why humans stay in the loop.

## 9. Decisions made while scaffolding

- **Local Supabase ports moved to 553xx.** Another local Supabase project on this Mac already uses the default 543xx ports, so this project uses 55321 (API) and 55322 (database). See `supabase/config.toml`.
- **Unused local Supabase services are skipped** (`npm run db:start` excludes Studio, Storage, Realtime and others) to save memory. Remove the `-x` list when you need Studio.
- **Seed data:** short answers are AI-assisted drafts, labelled on the page until `question.answer_reviewed_at` is set by a reviewer. Resources are 51 real links from named ministries and official YouTube channels (CrossExamined, Give Me An Answer, GodLogic Apologetics) (`src/server/db/seed-data.ts`), found with AI-assisted search and link-checked on Nov 25, 2026; they are drafts awaiting reviewer approval, and the editor rewrites each summary. Theology, wording, and which ministries to list are yours and your reviewers' decisions, not the AI's.
- **Service tests skip without a database**, so CI is green before a database exists there.
- **The DB connection is created lazily** (`getDb()`), so `next build` and unit tests don't need a database.

## 10. Open decisions

- Before M1 deploy: final name and domain; who the theological reviewer is.
- Before launch: donation link or not; which traditions are in scope on day one (default: creedal Christianity with tradition tags).
