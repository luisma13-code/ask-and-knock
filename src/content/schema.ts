/**
 * The content model: one YAML file per entity in /content.
 *
 * These Zod schemas are the single source of truth. They:
 * - validate every file when the site builds and in `npm run content:check`,
 * - generate content/_schema.yaml (`npm run content:schema`) for editors and AI agents,
 * - map 1:1 to CMS fields in v2 (flat, typed fields; one entity per file).
 *
 * Field names in files are snake_case so they read naturally in YAML and match
 * future database columns. Pure module: no file system access here.
 */
import { z } from "zod";
import { CATEGORY_SLUGS } from "./categories";
import { SEASON_SLUGS } from "./seasons";

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes.")
  .max(120)
  .describe("URL-safe id, unique within its folder. Must match the file name.");

const url = z
  .url({ protocol: /^https$/ })
  .max(2048)
  .describe("https link to the original.");

const isoDate = z.iso.date().describe("YYYY-MM-DD");

/** Bookkeeping fields every entity carries. v1 publishes everything; v2 adds the review workflow. */
const common = {
  status: z
    .enum(["draft", "published"])
    .describe("Only published files appear on the site. v1 marks everything published."),
  author: z.string().min(1).describe("Who wrote or compiled this entry."),
  reviewed_by: z
    .string()
    .describe(
      'Reviewing minister\'s name, without a title. Empty means a question page shows "Not yet reviewed by a minister." when SHOW_SAMPLE_PAGES is on.',
    ),
  reviewer_title: z.string().optional().describe("Reviewer's title, e.g. Rev. or Dr."),
  reviewer_organization: z.string().optional().describe("Reviewer's church or ministry."),
  reviewed_at: isoDate
    .nullable()
    .describe("Date of the review, YYYY-MM-DD. null until it is reviewed."),
  created_at: isoDate,
  updated_at: isoDate,
  locale: z.literal("en").describe("Language. Only English in v1."),
};

/** A ministry article, video, etc. that the summary draws on. */
export const sourceSchema = z.object({
  name: z.string().min(1).describe("Ministry or site name, e.g. Stand to Reason."),
  title: z.string().min(1).describe("Title of the page or video."),
  url,
});

/** A Bible verse quoted in full on a question page. */
export const verseSchema = z.object({
  reference: z.string().min(1).describe("e.g. John 8:58 or Romans 1:19–20"),
  translation: z.literal("BSB").describe("Berean Standard Bible (public domain)."),
  text: z.string().min(1).describe("Exact BSB text. content:check compares it to the Bible data."),
  context_page_slug: slug.describe("Slug of the passage file for the Read in context link."),
});

export const LANGUAGES = ["hebrew", "aramaic", "greek"] as const;

/** Explains one Hebrew, Aramaic or Greek word whose meaning is easy to miss in English. */
export const languageNoteSchema = z.object({
  word: z.string().min(1).describe("The word in its own script, e.g. חֶסֶד"),
  transliteration: z.string().min(1).describe("The word in English letters, e.g. hesed"),
  language: z.enum(LANGUAGES),
  reference: z.string().min(1).describe("A verse that uses the word, e.g. Exodus 34:6"),
  text: z.string().min(1).max(600).describe("2–4 sentences in our words, drawn from the source."),
  source: sourceSchema.describe("The lexicon or ministry page the note draws on."),
});

export const EVIDENCE_KINDS = ["inscription", "manuscript", "ancient_writing"] as const;

/** One find from history or archaeology. Questions and passages list the slugs they use. */
export const evidenceSchema = z
  .object({
    slug,
    name: z.string().min(1).max(80).describe("What the find is usually called."),
    kind: z.enum(EVIDENCE_KINDS),
    date: z.string().min(1).describe("When it was made, as a range or 'about'. Check two sources."),
    found: z
      .string()
      .min(1)
      .optional()
      .describe("Where, and when if known. Leave out for a writing that was never lost."),
    shows: z.string().min(1).max(500).describe("1–3 sentences: what the find itself supports."),
    does_not_show: z
      .string()
      .min(1)
      .max(500)
      .describe("1–3 sentences: what it can't tell us, and anything specialists dispute."),
    sources: z.array(sourceSchema).min(1).max(3).describe("Where the facts come from."),
    ...common,
  })
  .strict();

const evidenceSlugs = z
  .array(slug)
  .min(1)
  .max(3)
  .optional()
  .describe("Optional. Slugs of files in content/evidence, in the order shown.");

export const RESOURCE_TYPES = ["article", "video", "podcast", "book"] as const;
export const AUDIENCES = ["beginner", "intermediate", "advanced"] as const;
export const RESOURCE_ROLES = ["start_here", "go_deeper", "objection", "other_view"] as const;

/** A curated resource card shown under the answer. */
export const resourceSchema = z.object({
  slug,
  title: z.string().min(1),
  url,
  type: z.enum(RESOURCE_TYPES),
  role: z
    .enum(RESOURCE_ROLES)
    .describe(
      "Page section. Exactly one start_here per question. Order in the file = order shown.",
    ),
  creator: z.string().nullable().describe("Person who made it, if known."),
  organization: z
    .string()
    .min(1)
    .describe("Ministry or publisher credited on the card. Must be a name on the approved list."),
  audience: z.enum(AUDIENCES),
  duration_minutes: z.number().int().positive().nullable(),
  summary: z.string().min(1).max(600).describe("40–80 words, in our words, never copied."),
});

const testsBoxText = z
  .string()
  .min(1)
  .max(400)
  .describe("In our words. May link to other pages of this site, like the answer.");

/** A comparison under the tests. Every row has one cell per column. */
const testsBoxTable = z
  .object({
    title: z.string().min(1).max(120),
    columns: z.array(z.string().min(1).max(60)).min(2).max(4),
    rows: z
      .array(z.array(z.string().min(1).max(200)))
      .min(2)
      .max(8),
    note: z
      .string()
      .min(1)
      .max(500)
      .optional()
      .describe("What the reader should know about how the numbers were counted."),
  })
  .strict()
  .refine((t) => t.rows.every((r) => r.length === t.columns.length), {
    message: "Every row needs one cell per column.",
    path: ["rows"],
  });

/** A box under the short answer: the tests historians use, and how the Bible does on each. */
export const testsBoxSchema = z
  .object({
    title: z.string().min(1).max(100),
    intro: testsBoxText.optional(),
    tests: z
      .array(
        z
          .object({
            name: z
              .string()
              .min(1)
              .max(80)
              .describe(
                "The criterion and its rule, e.g. Early attestation: the sources date from close to the events",
              ),
            points: z
              .array(testsBoxText)
              .min(1)
              .max(3)
              .describe("Short bullets, one sentence each: how the Bible meets it."),
          })
          .strict(),
      )
      .min(2)
      .max(8),
    tables: z.array(testsBoxTable).max(3).optional(),
    sources: z.array(sourceSchema).min(1).max(10).describe("Where the facts and numbers are from."),
  })
  .strict();

export const questionSchema = z
  .object({
    slug,
    question: z.string().min(5).max(200).describe("The question as a visitor would ask it."),
    also_asked: z
      .array(z.string().min(3).max(200))
      .max(12)
      .optional()
      .describe(
        'Optional. Other ways visitors word this question, such as "Is God real?". Search uses them, and the page shows them under the title.',
      ),
    category: z.enum(CATEGORY_SLUGS),
    seasons: z
      .array(z.enum(SEASON_SLUGS))
      .min(1)
      .optional()
      .describe("Optional. Seasons whose home page panel and page list this question."),
    answer_summary: z
      .string()
      .min(1)
      .describe(
        "100–200 words in our words, synthesized from the sources below. May use **bold** for one or two key ideas and [words](/passages/slug) or [words](/questions/slug) links.",
      ),
    sources: z.array(sourceSchema).describe("2–3 sources the summary draws on."),
    tests_box: testsBoxSchema
      .optional()
      .describe("Optional. A box of historical tests and comparisons, under the short answer."),
    verses: z.array(verseSchema).describe("2–4 key verses, quoted in full."),
    language_notes: z
      .array(languageNoteSchema)
      .max(3)
      .optional()
      .describe("Optional. Only where the Hebrew or Greek changes how a passage reads."),
    evidence: evidenceSlugs,
    show_crisis_line: z
      .boolean()
      .optional()
      .describe("Optional. true shows crisis line help under the answer. Use it for suffering."),
    resources: z.array(resourceSchema),
    related: z
      .array(z.object({ slug, title: z.string().min(1) }))
      .describe("Other questions to suggest. Titles are copied so the page renders on its own."),
    ...common,
  })
  .strict();

/** A short, cited piece of context about a passage or book. */
export const studyNoteSchema = z.object({
  source_name: z.string().min(1),
  source_title: z.string().min(1),
  source_url: url,
  text: z.string().min(1).max(900).describe("2–4 sentences, summarized in our words."),
});

/** A "Read in context" page: the full passage around a verse, with notes. (Phase 3) */
export const passageSchema = z
  .object({
    slug,
    reference: z.string().min(1).describe("e.g. John 8:48–59"),
    book: slug.describe("Book slug, e.g. john or 1-corinthians"),
    chapter: z.number().int().positive(),
    verse_start: z.number().int().positive(),
    verse_end: z.number().int().positive(),
    focus_verses: z.array(z.number().int().positive()).describe("Verses to highlight."),
    translation: z.literal("BSB"),
    passage_verses: z.array(z.object({ number: z.number().int().positive(), text: z.string() })),
    evidence: evidenceSlugs,
    study_notes: z.array(studyNoteSchema).describe("2–3 notes, each from a different source."),
    ...common,
  })
  .strict();

/** Intro notes for one Bible book, shown on every chapter of the reader. (Phase 2) */
export const bookSchema = z
  .object({
    slug,
    name: z.string().min(1),
    testament: z.enum(["old", "new"]),
    study_notes: z.array(studyNoteSchema),
    ...common,
  })
  .strict();

export const PUBLISHER_KINDS = [
  "approved",
  "reference",
  "museum",
  "other_view",
  "own_teaching",
] as const;

/** One approved publisher (database table `publisher`, copied to content/sources.yaml). docs/SOURCES.md explains the standard. */
export const publisherSchema = z
  .object({
    name: z.string().min(1).describe("Exactly as used in a resource's organization field."),
    kind: z.enum(PUBLISHER_KINDS).describe("What the publisher may be used for."),
    sites: z.array(z.string().min(1)).describe("Its own web addresses, without https://."),
    channels: z
      .array(z.string().startsWith("@"))
      .optional()
      .describe("Its official YouTube channel handles."),
    authors: z
      .array(z.string().min(1))
      .optional()
      .describe("For a general publisher: the only authors approved."),
    statement: url.nullable().describe("Its statement of faith. Required when approved."),
    statement_from: z
      .string()
      .min(1)
      .optional()
      .describe("Whose statement it is, when it isn't the publisher's own."),
    note: z.string().optional().describe("Anything an editor should know."),
    checked_at: isoDate.describe("When it was last checked. Check again after a year."),
  })
  .strict()
  .refine((p) => p.kind !== "approved" || p.statement !== null, {
    message: "An approved publisher needs a statement of faith link.",
    path: ["statement"],
  });

export const publisherListSchema = z.object({ publishers: z.array(publisherSchema) }).strict();

export type Publisher = z.infer<typeof publisherSchema>;
export type QuestionFile = z.infer<typeof questionSchema>;
export type TestsBox = z.infer<typeof testsBoxSchema>;
export type LanguageNote = z.infer<typeof languageNoteSchema>;
export type EvidenceFile = z.infer<typeof evidenceSchema>;
export type ResourceEntry = z.infer<typeof resourceSchema>;
export type PassageFile = z.infer<typeof passageSchema>;
export type BookFile = z.infer<typeof bookSchema>;
