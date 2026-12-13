import "server-only";
import MiniSearch from "minisearch";
import { categoryName } from "@/content/categories";
import { plainAnswer } from "@/lib/answer-text";
import type { QuestionFile } from "@/content/schema";
import { content } from "@/server/content/source";

/**
 * Site search over the content files, using MiniSearch (an in-memory index).
 *
 * - Questions match on their title (weighted most), category, answer, verses and
 *   original-language notes, so "hesed" or "Yeshua" finds the right page.
 * - Resources match on title, summary, creator and ministry.
 * - Prefix matching finds "resurr" and fuzzy matching tolerates typos, so
 *   "ressurection" still finds "Is the resurrection historical?".
 * Questions are shown before resources. The index is built from the content
 * once per server (on every request in development), which is instant at
 * this size.
 */

export const MAX_QUERY_LENGTH = 100;

export type QuestionHit = {
  id: string;
  title: string;
  slug: string;
  shortAnswer: string;
  categoryName: string | null;
};

export type ResourceHit = {
  id: string;
  title: string;
  url: string;
  type: "article" | "video" | "podcast" | "book";
  summary: string;
  audience: "beginner" | "intermediate" | "advanced";
  durationMinutes: number | null;
  creatorName: string | null;
  organizationName: string | null;
};

export type SearchResults = { query: string; questions: QuestionHit[]; resources: ResourceHit[] };

/** Trims, collapses spaces and caps length. Returns "" for an empty query. */
export function normalizeQuery(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

// Very common words carry no meaning for ranking ("is the bible reliable").
const STOP_WORDS = new Set(
  (
    "a an and are as at be by can could did do does for from has have how i if in is it its of on " +
    "or so that the this to was what when where who why will with would"
  ).split(" "),
);

/** Splits on anything that isn't a letter, number or apostrophe. */
function tokenize(text: string): string[] {
  return text.split(/[^\p{L}\p{N}'’]+/u).filter(Boolean);
}

/** Lowercases, drops possessives and stop words. */
function processTerm(term: string): string | null {
  const t = term
    .toLowerCase()
    .replace(/['’]s$/, "")
    .replace(/['’]/g, "");
  return t && !STOP_WORDS.has(t) ? t : null;
}

const baseOptions = {
  tokenize,
  processTerm,
  searchOptions: {
    prefix: (term: string) => term.length >= 3,
    fuzzy: (term: string) => (term.length >= 5 ? 0.2 : false),
  },
};

const QUESTION_FIELDS = ["id", "title", "slug", "shortAnswer", "categoryName"] as const;
const RESOURCE_FIELDS = [
  "id",
  "title",
  "url",
  "type",
  "summary",
  "audience",
  "durationMinutes",
  "creatorName",
  "organizationName",
] as const;

function buildIndexes(questions: QuestionFile[]) {
  const questionIndex = new MiniSearch({
    ...baseOptions,
    fields: ["title", "categoryName", "shortAnswer", "verses", "languageNotes"],
    storeFields: [...QUESTION_FIELDS],
    searchOptions: {
      ...baseOptions.searchOptions,
      boost: { title: 4, categoryName: 2, verses: 0.5, languageNotes: 0.5 },
    },
  });
  questionIndex.addAll(
    questions.map((q) => ({
      id: q.slug,
      title: q.question,
      slug: q.slug,
      shortAnswer: plainAnswer(q.answer_summary),
      categoryName: categoryName(q.category),
      verses: q.verses.map((v) => `${v.reference} ${v.text}`).join(" "),
      languageNotes: (q.language_notes ?? [])
        .map((n) => `${n.transliteration} ${n.text}`)
        .join(" "),
    })),
  );

  // A resource can be listed under several questions; index it once.
  const resources = new Map<string, ResourceHit & { credits: string }>();
  for (const q of questions) {
    for (const r of q.resources) {
      if (resources.has(r.slug)) continue;
      resources.set(r.slug, {
        id: r.slug,
        title: r.title,
        url: r.url,
        type: r.type,
        summary: r.summary,
        audience: r.audience,
        durationMinutes: r.duration_minutes,
        creatorName: r.creator,
        organizationName: r.organization,
        credits: [r.creator, r.organization].filter(Boolean).join(" "),
      });
    }
  }
  const resourceIndex = new MiniSearch({
    ...baseOptions,
    fields: ["title", "summary", "credits"],
    storeFields: [...RESOURCE_FIELDS],
    searchOptions: { ...baseOptions.searchOptions, boost: { title: 3, credits: 2 } },
  });
  resourceIndex.addAll([...resources.values()]);

  return { questionIndex, resourceIndex };
}

// Cache the indexes for as long as the content array is the same object
// (for the life of the server in production; per request in development).
let built: { source: QuestionFile[]; indexes: ReturnType<typeof buildIndexes> } | null = null;

function pick<K extends string>(hit: Record<string, unknown>, keys: readonly K[]) {
  return Object.fromEntries(keys.map((k) => [k, hit[k]])) as Record<K, unknown>;
}

export async function search(rawQuery: string): Promise<SearchResults> {
  const query = normalizeQuery(rawQuery);
  if (!query) return { query, questions: [], resources: [] };

  const questions = await content.listQuestions();
  if (built?.source !== questions) built = { source: questions, indexes: buildIndexes(questions) };
  const { questionIndex, resourceIndex } = built.indexes;

  return {
    query,
    questions: questionIndex
      .search(query)
      .slice(0, 10)
      .map((h) => pick(h, QUESTION_FIELDS) as QuestionHit),
    resources: resourceIndex
      .search(query)
      .slice(0, 12)
      .map((h) => pick(h, RESOURCE_FIELDS) as ResourceHit),
  };
}
