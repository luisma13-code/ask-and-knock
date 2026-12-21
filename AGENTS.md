# Project brief for AI assistants

## What this is

Ask & Knock (askandknock.com), named after Matthew 7:7. Formerly "Apologetics
Hub"; the folder still has that name.

A free, non-commercial website that helps people find trustworthy answers to
hard questions about Christianity. Each question page has a short answer,
synthesized from cited sources, full Bible verses, and curated resources (articles,
YouTube videos, podcasts, books) from named ministries. We link and
summarize; we never copy others' content.

## Current phase

v1: a read-only public site. 77 questions in 9 categories,
full Bible verses (Berean Standard Bible, public domain) with "Read in
context" pages, a Read the Bible page, and a contact form that emails the owner
(src/server/services/contact.ts; nothing is stored). The live site reads questions,
passages and finds from a Supabase table, and everything else from files; without database
settings it reads them from /content too ("The database" in docs/DEVELOPMENT.md). The
owner publishes drafts on the private page /admin. Logins and roles for others are v2. Past plans are in docs/archive/.
New ideas go in docs/ideas.md, not in code.

## Stack

Next.js 16 (App Router, Cache Components on) + TypeScript strict, Tailwind 4,
shadcn/ui, Zod 4, Supabase (Postgres, row-level security, Google sign-in for the
owner), YAML content files, MiniSearch, Vitest, Playwright, Vercel. The first
database prototype (Drizzle ORM) was removed; git tag v0-db-prototype keeps it.

## Structure

```text
content/           one YAML file per question, passage, Bible book or find from history
content/sources.yaml  copy of the publishers we may link to (the live list is in the database)
content/_schema.yaml  generated from src/content/schema.ts; never edit by hand
src/app            routes
src/content        Zod schemas, categories, cross-file content rules
src/server/content reads and validates content (the ContentSource: database or files)
src/server/admin   the private page's reads, checks and writes
supabase/          database migrations (tables, access rules, functions)
src/server/services what pages call
src/components     shared UI
src/lib            pure helpers
tests/             unit and e2e
```

## Rules

- Pages call functions in src/server/services; never read content files or the DB from components.
- Published questions, passages and finds live in the database; the owner publishes and edits them at /admin. Their files in /content are a copy that can be out of date (content/README.md): start from the `content-backup` branch when changing an existing one. Bible book notes live only in /content. Change the shape only in src/content/schema.ts, then run `npm run content:schema`.
- Keep files self-contained and flat (one entity per file, simple typed fields) so they map 1:1 to CMS fields in v2.
- `npm run content:check` must pass. Every question needs 2–3 cited sources (name, title, URL) and 2–4 verses with a context page.
- Link only to publishers on the approved list (database table `publisher`; content/sources.yaml is its copy; the standard is in docs/SOURCES.md). Adding one is Luis's decision, not yours: he does it at /admin/sources.
- Verse text is exact BSB text. Never type or paraphrase a verse from memory; copy it from the Bible data.
- Answer summaries and study notes are short and in our own words, with a citation. Never copy paragraphs from a source. Link to the original.
- Ground answers in Scripture: "The Bible teaches…" where it is plain; name each side where Christians who trust it differ. Give the evidence, and never write "most Christians", "Christians believe" or "For Christians" (docs/CONTENT.md, Wording).
- AI may draft summaries and notes only from the cited sources. Drafts stay `reviewed_by: ""` (shown as "Not yet reviewed by a minister." when SHOW_SAMPLE_PAGES is on) until a minister reviews them. Never fill in reviewed_by, reviewer_title, reviewer_organization or reviewed_at yourself.
- Answers and passages quote the BSB only. Other translations load from YouVersion when a visitor asks (src/server/services/translations.ts): never save that text, and always show its copyright notice.
- Never store copies of third-party content; YouTube uses links or the official embed.
- Every change includes or updates tests. CI must pass.
- Keep changes small: one feature per pull request.
- No new dependencies without explaining why and what the alternative is.
- Prefer clear code over clever code. Add a short comment where intent isn't obvious.
- Accessibility: semantic HTML, labels on inputs, keyboard navigation.

## v2 (not now)

Login with editor, reviewer and admin roles (Supabase Auth, RLS); an admin
screen or headless CMS that loads /content without restructuring; AI-assisted
resource discovery that creates `status: draft` entries for review. Don't
build these in v1.

## How to work with me

- Before coding, give a short plan and list the files you will touch.
- After coding, explain what you changed and why, in plain language.
- If something is ambiguous, ask instead of guessing.
- I am learning: point out concepts I should study and trade-offs you made.

## Commands

```text
npm run dev | npm run test | npm run e2e | npm run content:check | npm run content:links | npm run content:schema | npm run lint | npm run typecheck
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
