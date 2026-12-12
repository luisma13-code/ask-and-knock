# Apologetics Hub v1: design and implementation plan

Dec 10, 2026 · Luis · Status: **approved Dec 10. All five phases built; waiting on content review and deploy.**

v1 moves content out of the database into plain files in `/content`, grows the library from 10 to 34 questions, adds full Bible verses with "Read in context" pages, and adds a Read the Bible page. The existing site (design, question pages, resources, search) stays. The database, admin and AI discovery work is parked, not deleted, for v2. This replaces milestones M3 to M7 in [PLAN.md](PLAN.md) for v1; M4 (admin) and M8 (AI discovery) move to v2.

## 1. Decisions I need from you

| #   | Decision                                        | My recommendation                                                                       | Why                                                                                                                                                                                                                                                              |
| --- | ----------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Bible translation for verse text and the reader | **Berean Standard Bible (BSB)**                                                         | Modern English and dedicated to the public domain on Apr 30, 2023 ([terms](https://berean.bible/terms.htm)), so we can show the whole Bible. ESV/NIV/NLT limit how much a site may quote. KJV is the fallback.                                                   |
| 2   | Study notes on the Read the Bible page          | **Notes for all 66 books, plus passage notes wherever we have a context page**          | 2–3 hand-checked notes for every one of the 1,189 chapters is not realistic for v1. Book-level notes give every chapter cited context; chapters with a curated passage show those notes too.                                                                     |
| 3   | What happens to the database code               | **Keep it in the repo, unused by v1, and tag the current commit `v0-db-prototype`**     | v2 brings it back for logins, roles and the admin screen. Keeping it means type-checking still covers it; it no longer needs Docker to run v1.                                                                                                                   |
| 4   | "Not yet reviewed" label                        | **Keep it on answers until a reviewer's name is in the file**                           | v1 marks everything `published` as you asked, but the label stays honest until your reviewers sign off.                                                                                                                                                          |
| 5   | Two sources in your list                        | **Use Give Me An Answer for Cliffe Knechtle, and godlogicapologetics.com for GodLogic** | Cliffe runs Give Me An Answer (not Reasons to Believe or RZIM). godlogic.com is a domain for sale, not the ministry. I'd avoid RZIM as a source given the 2021 findings about its founder. Reasons to Believe (Hugh Ross) is still useful for science questions. |

## 2. What v1 ships

| Page                                                              | Route                                                           | New or kept                   |
| ----------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------- |
| Home (search, topics, popular questions)                          | `/`                                                             | Kept, now 9 topics            |
| All questions by topic                                            | `/questions`                                                    | New                           |
| Question page: summary with cited sources, full verses, resources | `/questions/[slug]`                                             | Kept, extended                |
| Verse context page: full passage + 2–3 cited study notes          | `/passages/[slug]`                                              | New                           |
| Read the Bible: pick book, chapter, verse                         | `/bible`, `/bible/[book]/[chapter]` (`#v16` highlights a verse) | New                           |
| Search over questions, summaries, verses and resources            | `/search`                                                       | Kept, re-implemented on files |
| About: how answers are sourced and reviewed                       | `/about`                                                        | New, short                    |

Everything is built from files at deploy time, so pages are static, fast and need no database or secrets on Vercel.

## 3. Content model

### Files

```text
content/
  _schema.yaml            generated JSON Schema (YAML form) for editors and AI agents
  questions/<slug>.yaml   one question, its answer, sources, verses, resources
  passages/<slug>.yaml    one "Read in context" page: full passage + study notes
  books/<book>.yaml       intro study notes for one Bible book (66 files)
data/
  bible/bsb/<book>.json   Berean Standard Bible text, imported by a script (data, not edited by hand)
```

**Rules that keep it CMS-ready**

- One file = one entity, and it renders on its own. A question file carries the verse text and the related-question titles it shows, so rendering never joins files.
- Flat, typed fields: strings, numbers, dates, and arrays of small objects. No deeper nesting, so each field maps to one form input in a CMS.
- Every entity has `status` (`draft` | `published`), `author`, `reviewed_by`, `reviewed_at`, `created_at`, `updated_at`, `locale`.
- Cross-file references are slugs only (`context_page_slug`). A content check makes sure each one exists, but rendering does not depend on reading the other file.

### Question file

```yaml
# yaml-language-server: $schema=../_schema.yaml#/definitions/Question
slug: is-jesus-really-god
question: Is Jesus really God?
category: jesus-and-the-resurrection # one of 7 fixed categories
status: published
author: Luis Alvarado
reviewed_by: "" # empty = shows "Not yet reviewed"
reviewed_at: null
created_at: 2026-12-10
updated_at: 2026-12-10
locale: en
answer_summary: >-
  About 100 words, written in our words, synthesizing the sources below.
sources:
  - name: Stand to Reason
    title: Where Did Jesus Claim to Be God?
    url: https://www.str.org/w/where-did-jesus-claim-to-be-god-
  - name: CrossExamined
    title: ...
    url: https://crossexamined.org/...
verses:
  - reference: John 8:58
    translation: BSB
    text: "“Truly, truly, I tell you,” Jesus declared, “before Abraham was born, I am!”"
    context_page_slug: john-8-48-59
resources: # the curated cards you already have
  - title: Where Did Jesus Claim to Be God?
    url: https://www.str.org/w/where-did-jesus-claim-to-be-god-
    type: article # article | video | podcast | book
    role: start_here # start_here | go_deeper | objection | other_view
    creator: Melinda Penner
    organization: Stand to Reason
    audience: beginner
    duration_minutes: null
    summary: 40–80 words in our words.
related:
  - slug: did-jesus-really-exist
    title: Did Jesus really exist?
```

### Passage file (verse context page)

```yaml
slug: john-8-48-59
reference: John 8:48–59
book: john
chapter: 8
verse_start: 48
verse_end: 59
focus_verses: [58]
translation: BSB
passage_verses: # full surrounding passage, one object per verse
  - number: 48
    text: ...
study_notes: # 2–3, each from a different source, in our words
  - source_name: GotQuestions.org
    source_title: What did Jesus mean when He said "before Abraham was, I am"?
    source_url: https://www.gotquestions.org/...
    text: 2–4 sentences of context, summarized and cited.
status: published
author: ...
reviewed_by: ""
```

### Book file

`slug`, `name`, `testament`, `study_notes[]` (same shape as above), plus the common status and author fields.

### Validation

- **Source of truth:** Zod schemas in `src/content/schema.ts`. `npm run content:schema` writes `content/_schema.yaml` with Zod's JSON Schema export. A `# yaml-language-server` line at the top of each file gives autocomplete and red squiggles in VS Code.
- **`npm run content:check`** (also in CI) fails the build if any file is invalid, a slug is duplicated, a `context_page_slug` is missing, a question has fewer than 2 sources, a passage has fewer than 2 or more than 3 notes, or **verse text doesn't match the BSB data**. That last check stops typos or AI-garbled verses from shipping.
- **`npm run content:links`** checks every external URL (run before each deploy; also part of v2's scheduled job).

## 4. Refactoring the existing code

The payoff of the early rule that "pages only call `src/server/services`" is that pages barely change. The services keep their names and return shapes, and only their insides switch from the database to files.

| Area                                             | Today                                                       | v1                                                                                                                                                                | Kept for v2                                                          |
| ------------------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Pages and design                                 | Home, question page, search, warm restyle                   | Kept. Question page gains Sources and Verses sections; new pages added                                                                                            | —                                                                    |
| Services (`src/server/services`)                 | Drizzle queries                                             | Same function signatures, reading from a content repository (`src/server/content`)                                                                                | A `ContentSource` interface so v2 can plug the database back in      |
| Data                                             | Supabase Postgres, migrations, RLS, seed                    | Not used at runtime. Code stays in `src/server/db`, `drizzle/`, `supabase/`, marked "v2"                                                                          | Yes, and tagged `v0-db-prototype`                                    |
| Seed (10 questions, 51 resources, draft answers) | `seed-data.ts`                                              | One-time script exports it to `content/questions/*.yaml`; answers rewritten with cited sources                                                                    | `seed-data.ts` removed after export; it's in git history and the tag |
| Search                                           | Postgres full-text + pg_trgm                                | MiniSearch index built from content (fuzzy, prefix, field weights). Same `search()` signature, same tests incl. "ressurection"                                    | Postgres search stays in the dormant code                            |
| Rendering                                        | Dynamic per request (`connection()`)                        | Static: `generateStaticParams` + `"use cache"`, rebuilt on each deploy                                                                                            | —                                                                    |
| Tests                                            | Unit, DB service, e2e                                       | Unit + content checks + e2e. DB tests keep skipping without a database                                                                                            | Yes                                                                  |
| Local setup                                      | Node + Docker + Supabase                                    | Node only                                                                                                                                                         | Docker only needed for v2 work                                       |
| Plan items                                       | M4 admin, M8 AI discovery                                   | Out of v1                                                                                                                                                         | Moved to the v2 roadmap                                              |
| `AGENTS.md` (brief for AI assistants)            | MVP rules: DB-first, no Bible text, AI never writes answers | Rewritten for v1: content lives in `/content`, BSB verse text is allowed, AI may draft cited answers that stay marked "Not yet reviewed" until a person signs off | Rules for the DB and roles move to a v2 section                      |

**New dependencies (each with the alternative considered):** `yaml` to parse files (alternative: JSON files, harder to hand-edit); `minisearch` for search (alternative: plain substring search, which has no typo tolerance). The Bible text is a one-time import from the official BSB download, not a runtime API.

**How the refactor is kept safe:** I do it first as its own step, with no new features, and it's done only when every existing page and test works with Docker turned off.

## 5. Bible text and study notes

- **Import:** `scripts/import-bsb.ts` turns the official BSB download into `data/bible/bsb/<book>.json` (book, chapter, verse, text). The script and source URL are committed so the import can be repeated.
- **Reader:** `/bible` shows a book grid (Old and New Testament). `/bible/john/3` shows the chapter with verse numbers; `#v16` scrolls to and highlights a verse. A small form takes "John 3:16" and goes there. Previous and next chapter links are included.
- **Notes on the reader:** each chapter shows the book's 2–3 intro notes. If a curated passage covers that chapter, its notes and a "Read in context" link show as well.
- **Note sources:** GotQuestions.org, Stand to Reason, CrossExamined, CARM, Reasonable Faith, BibleProject book overviews, and public-domain commentaries (Matthew Henry, Barnes' Notes) for older context. Notes are short summaries in our words with a citation, never copied paragraphs; public-domain commentary may be quoted briefly.

## 6. Proposed question list (34)

The 10 existing questions are marked ✓. The list draws on recurring themes in published lists of common skeptic questions (for example [Crosswalk](https://www.crosswalk.com/faith/spiritual-life/questions-skeptics-ask-and-answers-christians-should-know.html), [Lifeway Research / Mary Jo Sharp](https://research.lifeway.com/?p=921), [Christian Apologetics Alliance](https://christianapologeticsalliance.com/2016/08/01/10-answers-to-common-questions-raised-by-skeptics/)) and the topics the ministries you named cover most.

| Category                   | Questions                                                                                                                                                                                                                                                                        | Main sources to draw on                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| God's existence            | ✓ Does God exist? · If everything needs a cause, who created God? · Is the universe fine-tuned for life? · Isn't faith just believing without evidence? · ✓ Where does morality come from?                                                                                       | Reasonable Faith, CrossExamined, Stand to Reason, GotQuestions                              |
| Suffering and evil         | ✓ Why does God allow suffering and evil? · Why doesn't God stop natural disasters and disease? · Where is God when I'm suffering?                                                                                                                                                | CrossExamined, Give Me An Answer, GotQuestions, Tim Keller                                  |
| The Bible                  | ✓ Is the Bible reliable? · Hasn't the Bible been changed over time? · Doesn't the Bible contradict itself? · Who decided which books are in the Bible? · ✓ Can we trust the Gospels? · Does archaeology support the Bible?                                                       | CARM, GotQuestions, Crossway, CrossExamined, Stand to Reason                                |
| Jesus and the resurrection | ✓ Did Jesus really exist? · ✓ Is the resurrection historical? · ✓ Is Jesus really God? · Wasn't Jesus just a good moral teacher? · Was Jesus copied from pagan myths? · Did Jesus fulfill Old Testament prophecy?                                                                | Stand to Reason, Reasonable Faith, CrossExamined, GodLogic, CARM                            |
| Other religions            | ✓ Do all religions lead to the same God? · What about people who never hear about Jesus? · Isn't it arrogant to say Jesus is the only way? · Do Christians and Muslims worship the same God?                                                                                     | Give Me An Answer, GodLogic, bethinking, GotQuestions                                       |
| Science and faith          | ✓ Do science and faith conflict? · Does evolution disprove God? · How old does the Bible say the earth is? · Are miracles possible?                                                                                                                                              | BioLogos, Reasons to Believe, Answers in Genesis (each view shown fairly), Reasonable Faith |
| The character of God       | Is the God of the Old Testament different from the God of the New? · Why did God command the destruction of the Canaanites? · How can a loving God send people to hell? · If God exists, why does he seem hidden? · Does the Bible support slavery? · Why did Jesus have to die? | CrossExamined, Stand to Reason, CARM, GotQuestions, Reasonable Faith                        |

For each question: an answer summary of about 100–150 words synthesized from 2–3 sources (each cited by name and URL, each link checked), 2–4 full verses with "Read in context" pages, and the existing resource cards where they fit. Expect roughly 80–100 passage pages and 66 book files.

## 7. Implementation phases

Each phase ends with something you can click through, passing checks, and a commit.

1. ✓ **Refactor to files (no new features).** Content schema, loader and checks; export the 10 questions and 51 resources to YAML; services read files; MiniSearch; static rendering; tag `v0-db-prototype`. _Done when_ every current page and test passes with Docker off.
2. ✓ **Bible text and reader.** Import BSB, `/bible` pages, verse highlighting, 66 book files with cited notes. _Done when_ any chapter loads, "John 3:16" jumps to the verse, and every chapter shows 2–3 cited notes.
3. ✓ **Verses and context pages.** Verses section on question pages, `/passages/[slug]`, verse-text check against BSB. _Done when_ the 10 existing questions each have verses and working context pages.
4. ✓ **Content: 24 new questions** in batches by category (about 6 per batch), with sources researched and link-checked and passages written. The existing 10 answers are rewritten with citations. _Done when_ all 34 pass `content:check` and `content:links`.
5. ✓ **Docs and launch prep.** README with the content schema and "how to add a question", `_schema.yaml`, `/questions` and `/about` pages, CI content checks, Lighthouse pass, and Vercel deploy settings. _Done when_ a production build deploys with no database and you approve the content.

Phases 1–3 are code; phase 4 is mostly research and writing and is the longest. I'd show you one finished category before writing the rest, so you can adjust tone and length early.

## 8. v2 roadmap (also goes in the README)

- **Login and roles:** Supabase Auth with `editor`, `reviewer` and `admin` roles. Editors submit drafts, reviewers approve, admins manage people. The parked schema, RLS policies and `is_editor()` function are the starting point.
- **CMS or admin panel:** the file schema maps 1:1 to CMS fields (one entity per file, flat typed fields, `status`, `author`, `reviewed_by`). An import script loads `/content` into the database or a headless CMS without restructuring.
- **AI-assisted resource discovery** (old M8): suggestions arrive as `status: draft` files or rows for review.
- **Suggest-a-question form**, scheduled link checks, analytics.

## 9. Risks

| Risk                                                  | Mitigation                                                                                                                          |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Wrong or misquoted verse text                         | Text comes from the BSB data, and CI fails on any mismatch                                                                          |
| Copyright                                             | Summaries and notes in our words with citations; full text only from the public-domain BSB; public-domain commentary for any quotes |
| Theology mistakes in AI-assisted summaries            | "Not yet reviewed" label until a reviewer signs; one category shown to you before the rest                                          |
| Content volume (34 questions, ~90 passages, 66 books) | Batches by category; the schema check catches gaps early                                                                            |
| Broken source links                                   | `content:links` before each deploy                                                                                                  |
