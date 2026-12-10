# Project brief for AI assistants

## What this is

A free, non-commercial website that helps people find trustworthy answers to
hard questions about Christianity. Each question page has a short answer
written by the editor and a curated set of linked resources (articles,
YouTube videos, podcasts, books) from named ministries. We link and
summarize; we never copy others' content.

## Current phase

MVP. Read-only public site, one editor account, 10 questions.
Out of scope: visitor accounts, comments, AI features, mobile app,
YouTube auto-ingestion, Bible API. Do not add these.
New ideas go in docs/ideas.md, not in code.

The full design and milestone status is in docs/PLAN.md.

## Stack

Next.js 16 (App Router, Cache Components on) + TypeScript strict, Tailwind 4,
shadcn/ui, Supabase Postgres + Auth, Drizzle ORM, Zod 4, Vitest, Playwright, Vercel.

## Structure

```text
src/app        routes (public, admin, api/v1, api/cron)
src/server     db schema, services, auth
src/components shared UI
src/lib        zod schemas and pure helpers
drizzle/       SQL migrations (generated + hand-written RLS)
tests/         unit and e2e
```

## Rules

- Pages call functions in src/server/services; never query the DB from components.
- Validate all input with Zod on the server.
- Public reads only `published` rows; writes require the editor role (RLS + server check).
- Never store copies of third-party content; YouTube uses the official embed.
- Every change includes or updates tests. CI must pass.
- Keep changes small: one feature per pull request.
- No new dependencies without explaining why and what the alternative is.
- Prefer clear code over clever code. Add a short comment where intent isn't obvious.
- Accessibility: semantic HTML, labels on inputs, keyboard navigation.
- Never write theology or the public wording of answers. Leave [Placeholder] text for the editor.

## How to work with me

- Before coding, give a short plan and list the files you will touch.
- After coding, explain what you changed and why, in plain language.
- If something is ambiguous, ask instead of guessing.
- I am learning: point out concepts I should study and trade-offs you made.

## Commands

```text
npm run dev | npm run test | npm run e2e | npm run db:reset | npm run lint | npm run typecheck
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
