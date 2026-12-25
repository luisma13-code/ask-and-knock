# Development guide

How the code is organized and how its parts work. To run the site, see [README.md](../README.md#run-it-locally). To edit questions, see the [content guide](CONTENT.md).

## Project layout

```text
content/                   the site's content, one YAML file per entity
src/app/                   routes
src/content/               Zod schemas, categories, content rules
src/server/content/        reads and validates content, from the database or content/
src/server/services/       what pages call; the only place that reads content
src/server/admin/          the private page: drafts, checks, publishers
src/components/            shared UI (shadcn components live in ui/)
src/lib/                   pure helpers
scripts/                   content:check, content:import, content:links, content:schema, bible:import
supabase/                  the database's tables and access rules (migrations/), local settings
tests/unit, tests/e2e      Vitest and Playwright tests
docs/                      guides, learning log, ideas; old plans in archive/
```

## Commands

| Command                  | What it does                                                     |
| ------------------------ | ---------------------------------------------------------------- |
| `npm run dev`            | Start the dev server on http://localhost:3000                    |
| `npm run build`          | Production build                                                 |
| `npm run lint`           | ESLint                                                           |
| `npm run typecheck`      | TypeScript, no output files                                      |
| `npm run format`         | Prettier (`format:check` only checks)                            |
| `npm test`               | Vitest unit, service and content tests                           |
| `npm run e2e`            | Playwright end-to-end tests (starts the dev server for you)      |
| `npm run content:check`  | Validate every file in `content/` (`-- --strict` before launch)  |
| `npm run content:links`  | Check every external URL in `content/` (needs the network)       |
| `npm run content:import` | Compare `content/` with the database (`-- --write` copies it in) |
| `npm run content:schema` | Regenerate `content/_schema.yaml` from the Zod schema            |
| `npm run bible:import`   | Re-import the Berean Standard Bible into `data/bible/bsb/`       |
| `npm run db:start`       | Start a local Supabase database in Docker (ports 55321, 55322)   |
| `npm run db:stop`        | Stop it                                                          |
| `npm run db:reset`       | Wipe the local database and rerun `supabase/migrations/`         |

The first time you run `npm run e2e`, download the test browser once:

```bash
npx playwright install chromium
```

## Settings

The site runs without any settings. Each one turns on an optional part. Copy [`.env.example`](../.env.example) to `.env.local`, fill in what you need and restart `npm run dev`. Git ignores `.env.local`; never commit a key.

| Variable                                   | Turns on                                                                                            |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`                           | Contact form: sends messages with [Resend](https://resend.com). A key with sending access is enough |
| `CONTACT_TO_EMAIL`                         | Contact form: where messages go                                                                     |
| `CONTACT_FROM_EMAIL`                       | Contact form: sender address on a domain verified in Resend (optional)                              |
| `YVP_APP_KEY`                              | More translations on passage pages, from the [YouVersion Platform](https://platform.youversion.com) |
| `SHOW_SAMPLE_PAGES`                        | The minister demo, when set to `true` on a deployed site: sample pages and review labels            |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Reading questions, passages and finds from the database. See [The database](#the-database)          |
| `SEASON`                                   | Which season the home page shows: by date when empty. See [Seasons](#seasons)                       |

To deploy your own copy, import the repo in [Vercel](https://vercel.com), which detects Next.js, and add any settings there. No database is needed: without one, the site is built from `content/`. Change `SITE` in `src/lib/site.ts` to your own name, address and links first.

## How the parts work

- **Pages** are built ahead of time from `content/` and `data/bible/`, except search and contact. Search tolerates typos.
- **Name, address and verse** are in `src/lib/site.ts`. The logo is drawn in `src/app/icon.svg` and `src/components/open-door.tsx`; change both together.
- **Light and dark mode** follow the system setting until a visitor presses the switch (`src/lib/theme.ts`). Colors are in `src/app/globals.css`.
- **Bible text** is the Berean Standard Bible, in `data/bible/bsb/`. `content:check` fails if a quoted verse differs from it.
- **Other translations** load on request through the server, so the key stays private (`src/server/services/translations.ts`). Publishers license this text for display only: never save it in the repo or the build, and always show its copyright notice. The API doesn't offer the ESV, KJV or NLT in English (checked December 2026), so those are links.
- **The contact form** checks each message and emails it (`src/server/services/contact.ts`). Nothing is stored. A hidden field, a minimum time and hourly limits slow down spam; the limits live in each server's memory.
- **The public email address** is `SITE.email`. [ImprovMX](https://improvmx.com) forwards its mail, outside this code.
- **Sample minister pages** are under `/samples`. They are made up, carry a banner and always show with `npm run dev`. The same flag (`showSamplePages()` in `src/lib/samples.ts`) turns on all review wording: the "Not yet reviewed by a minister." label under each question's title, the "Ministerial review is coming soon" notice and the About page's review paragraphs. With it off, visitors see no review labels or claims about review. Invitations for ministers to help (the contact page's "Help review answers" choice and the line at the end of About) always show. When real reviewers replace the samples, switch that wording to its own setting, then delete `src/app/(public)/samples/`, `src/lib/samples.ts`, their two test files and the sample link check in `tests/e2e/contact.spec.ts`.
- **Search engines** get `/sitemap.xml` and `/robots.txt` (`src/app/sitemap.ts`, `src/app/robots.ts`). Share images come from `src/lib/share-image.tsx`, and structured data (JSON-LD) from `src/lib/structured-data.ts`. Every new page needs `alternates: { canonical: "/its-path" }` in its metadata.
- **The Share button** (`src/components/share-button.tsx`) shares the link through the device's own share menu, which already lists the reader's apps. Browsers without one, such as Firefox on computers, get a Copy link button instead. It also offers a tall story picture, drawn in `src/lib/story-image.tsx` and served at the page's address plus `/story.png`. Some apps, such as Instagram, drop a link sent with a picture, so sharing the picture also copies the link. A season gets its own drawing in `SEASON_ART`; without one it uses the open door. The heading font is in `src/assets/fonts/`, because the image maker can't read the web font. Its usual "&", h, m, n and s are set as the defaults in that file: browsers swap them in by themselves (the font's `rvrn` feature), and the image maker doesn't.
- **Visit counts** use Vercel Web Analytics, without cookies (`<Analytics />` in `src/app/layout.tsx`).

## Seasons

The home page can show one seasonal panel between the search box and "Explore by topic". Christmas has the full blue panel, from December 1 to January 6. Martin Luther King Jr. Day has the light card, from a week before the third Monday in January through that Monday.

- **By date:** this is the default. The page checks the date in US Eastern time about once an hour, so a season starts and ends without a redeploy.
- **By hand:** in Vercel, open **Settings → Environment Variables**, set `SEASON`, and redeploy. Choose the Preview environment to try it without changing the live site.

  | `SEASON`        | What the home page shows            |
  | --------------- | ----------------------------------- |
  | empty or `auto` | The season for today's date, if any |
  | `christmas`     | That season, whatever the date      |
  | `off`           | No season                           |

- **Questions:** add `seasons: [christmas]` to a question's file. It keeps its topic and its own page all year. The full panel shows up to six and the light card three, starting with the season's `featured` list in `src/content/seasons.ts`, and `/seasons/christmas` lists them all, in or out of season.
- **Short link:** every season gets one from its slug, such as `/christmas` for `/seasons/christmas` (`next.config.ts`). Don't give a page the same address as a season.
- **Safety rule:** a season with fewer than three published questions stays hidden, even when `SEASON` names it.
- **Dates, heading, verse and display** (`full` or `light`) are in `src/content/seasons.ts`. The drawings are in `src/components/season-panel.tsx`.

## Rules to keep

- **Privacy:** if you change what the site collects, or add a service that handles visitors' data, update `/privacy`, the note in `src/components/contact-form.tsx`, and `POLICIES_UPDATED` in `src/lib/legal.ts`.
- **Giving:** show `GIVING_NOTICE` next to any giving link. Gifts pay for hosting and upkeep and are not tax-deductible, so don't call them donations to a ministry or charity.
- **Suffering:** answers about it show a crisis line. Set `show_crisis_line: true` on the question. The private page reminds the owner.

## The database

The live site reads questions, passages and finds from one Supabase table, `content_entry`: one row per entry, with the same fields as its YAML file. The approved publishers are in a second table, `publisher`, which the owner changes on [the private page](#the-private-page). Bible text and book notes stay in files. Without the database settings, as in CI or a fresh clone, all content comes from `content/`, and the publishers from `content/sources.yaml`, a copy the backup keeps up to date. `npm run content:check` and `content:links` read the database's list when `.env.database.local` has its settings.

- **Access rules** are in `supabase/migrations/`. The public key can read published entries and the publisher list, and nothing else. The site uses only that key.
- **Caching:** pages are prebuilt, so they don't wait for the database. Search runs on each visit and may read it. If the database is down or slow, search and the sitemap use the files. A build stops instead, which leaves the last good version live.
- **The files on Vercel:** before each Vercel build, `scripts/content-snapshot.ts` copies the database's published entries over `content/` (for that build only), so the fallback has every answer as of the deploy. Elsewhere `content/` is used as it is; `CONTENT_SNAPSHOT=1 npm run build` runs the copy locally and overwrites your files.
- **Content changes:** editing a file in `content/` doesn't change the live site by itself. After the pull request is merged, the owner runs `npm run content:import` to see what differs, then `npm run content:import -- --write`, and redeploys. That adds new entries. Answers published on [the private page](#the-private-page) are newer than their files, so entries that differ are left alone. To replace one anyway, name it: `--overwrite=does-god-exist`. It needs `SUPABASE_URL` and the owner's `SUPABASE_SECRET_KEY` in `.env.database.local`, which Git ignores. That key can change anything in the database, so the site never uses it.
- **Removing or renaming an entry:** the import never deletes, so deleting a file leaves its page live. First set `status: draft` in the file, import it with `--overwrite=its-slug` and redeploy. Then delete or rename the file.

To try it locally, start Docker Desktop, run `npm run db:start` and `supabase migration up --local`, then put the API URL and secret key from `supabase status` in `.env.database.local` and import.

## The private page

`/admin` is where the owner reads drafts, fixes their wording, sends them back with a note and publishes them. Publishing needs no release. When a draft changes a live answer, its page shows both versions side by side (`src/lib/compare-answers.ts`).

- **Drafts** are in the table `content_draft`, apart from published entries. Publishing calls the database function `publish_drafts`, which moves drafts into `content_entry`, all of them or none.
- **Who may use it:** one account, listed in `private.site_owner`. The database checks it on every read, edit and publish. The page checks too, but only for a clearer message.
- **Approved sources** are at `/admin/sources`, where the owner adds, changes and removes publishers (`src/server/admin/publishers.ts`). A change that would make a live answer or find fail the checks is refused, with the answers it would break. The database lets only the owner's account change the list.
- **Checks:** a draft has to pass the same rules as `npm run content:check -- --strict` (`src/server/admin/check-drafts.ts`). A draft that changed after the owner opened it is refused.
- **Where it's on:** the live site, and your own computer with a local database. Previews share the live database, so there it's off (`adminEnabled()`).
- **Sign-in** is with Google, through Supabase Auth, using `@supabase/supabase-js` and `@supabase/ssr`. `src/proxy.ts` keeps it fresh. Any other Google account is turned away.

To set it up:

1. Run the SQL in `supabase/migrations/`.
2. In Google Cloud, create an OAuth client for a web application. Its redirect address is the callback URL that Supabase shows for the Google provider. Paste the client ID and secret into that provider.
3. In Supabase's Authentication settings, set the Site URL and add `https://your-address/admin/callback` to the redirect URLs.
4. Sign in at `/admin` once with the owner's Google account. This creates the account, but the page still turns it away.
5. Run `insert into private.site_owner select id from auth.users where email = '…'` with that address. It should add one row.
6. Turn off new sign-ups and the Email provider in Supabase's Authentication settings, then sign in again.

## The backup

Answers published on the private page exist only in the database, so every night `.github/workflows/backup.yml` saves all published entries to the [`content-backup`](../../tree/content-backup) branch. Each night with changes is one commit, so older versions stay available.

- **What's in it:** published questions, passages and finds, and the publisher list as `content/sources.yaml`. Drafts aren't, because this repository is public.
- **Checks:** the same run puts the backup through `npm run content:check -- --strict`, because answers published on the private page never pass through CI. A failure emails the owner but still saves the backup.
- **Settings:** the workflow needs two repository variables, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. The public key can only read published entries and the publisher list.
- **Run it now:** on GitHub, open Actions > Backup > Run workflow.
- **If it fails,** GitHub emails the owner and the last backup stays as it was. GitHub also pauses scheduled jobs after 60 days without activity in the repository. To restart it, open Actions > Backup and enable it.

To restore, copy the backup over `content/` and import it:

```bash
git fetch origin content-backup
git restore --source origin/content-backup -- content/questions content/passages content/evidence content/sources.yaml
npm run content:import -- --restore
```

The last command lists what differs. Add `--write` to put back missing entries, and `--overwrite=its-slug` for one whose text is wrong. `--restore` also lists links to entries that were unpublished, instead of stopping. Then redeploy. For an older version, use a commit from that branch instead of `origin/content-backup`.
