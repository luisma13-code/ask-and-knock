import "server-only";
import MiniSearch from "minisearch";
import { categoryName } from "@/content/categories";
import { plainAnswer } from "@/lib/answer-text";
import type { QuestionFile } from "@/content/schema";
import { listSearchableQuestions } from "@/server/content/source";

/**
 * Site search over the content files, using MiniSearch (an in-memory index).
 *
 * - Questions match on their title and `also_asked` phrasings (weighted most),
 *   category, answer, verses and original-language notes, so "hesed" or
 *   "Yeshua" finds the right page.
 * - Each question hit is "strong" when its title, other phrasings, topic or
 *   original-language notes match every meaningful word of the query (or all
 *   but one, for long queries). A word found only in the answer text or a
 *   verse doesn't count: "Is it ok to drink?" shouldn't pass for an answer
 *   because one answer mentions "a drink". Strong
 *   hits come first. With none, the page says honestly that we haven't
 *   answered that exact question yet and shows the rest as related.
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

export type SearchResults = {
  query: string;
  questions: QuestionHit[];
  resources: ResourceHit[];
  /**
   * "strong": at least one question closely matches the query.
   * "related": results share some words with the query but none answers it.
   * "none": nothing matched.
   */
  match: "strong" | "related" | "none";
};

/** Trims, collapses spaces and caps length. Returns "" for an empty query. */
export function normalizeQuery(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

// Very common words carry no meaning for ranking ("is the bible reliable"), or for
// deciding whether a question really matches ("is it ok to…", "should I…").
const STOP_WORDS = new Set(
  (
    "a an and are as at be by can could did do does for from has have how i if in is it its of on " +
    "or so that the this to was what when where who why will with would " +
    "ok okay me my we our us you your should really just about"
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
    fields: ["title", "alsoAsked", "categoryName", "shortAnswer", "verses", "languageNotes"],
    storeFields: [...QUESTION_FIELDS],
    searchOptions: {
      ...baseOptions.searchOptions,
      boost: { title: 4, alsoAsked: 4, categoryName: 2, verses: 0.5, languageNotes: 0.5 },
    },
  });
  questionIndex.addAll(
    questions.map((q) => ({
      id: q.slug,
      title: q.question,
      alsoAsked: (q.also_asked ?? []).join(" "),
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

/** The meaningful words of a query, as the index sees them ("Is it ok to eat pork?" → eat, pork). */
export function queryTerms(query: string): string[] {
  const terms = tokenize(query)
    .map(processTerm)
    .filter((t): t is string => t !== null);
  return [...new Set(terms)];
}

/**
 * Whether a hit that matched `matched` of `total` meaningful words is a close match.
 * Short queries must match every word; from four words on, one may be missing
 * ("why does a good god let bad things happen" still finds the suffering answer).
 */
export function isStrongMatch(matched: number, total: number): boolean {
  if (total === 0) return false;
  return total >= 4 ? matched >= total - 1 : matched === total;
}

// The fields that say what a question is about. Answers and verses are long and full
// of everyday words ("drink", "eat", "pray"), so a word found only there doesn't make
// a question a close match; those questions still show up as related answers.
const CORE_FIELDS = ["title", "alsoAsked", "categoryName", "languageNotes"];
// Likewise a resource matches closely by its title, speaker or ministry ("Knechtle").
const RESOURCE_CORE_FIELDS = ["title", "credits"];

export async function search(rawQuery: string): Promise<SearchResults> {
  const query = normalizeQuery(rawQuery);
  if (!query) return { query, questions: [], resources: [], match: "none" };

  const questions = await listSearchableQuestions();
  if (built?.source !== questions) built = { source: questions, indexes: buildIndexes(questions) };
  const { questionIndex, resourceIndex } = built.indexes;

  const total = queryTerms(query).length;
  // Close matches first, best first; then everything else the full search found.
  const strong = questionIndex
    .search(query, { fields: CORE_FIELDS })
    .filter((h) => isStrongMatch(h.queryTerms.length, total));
  const strongIds = new Set(strong.map((h) => h.id));
  const hits = questionIndex.search(query);
  const ranked = [...strong, ...hits.filter((h) => !strongIds.has(h.id))];
  // A search for a speaker or ministry ("Knechtle") is a close match on resources alone.
  const resourceHits = resourceIndex.search(query);
  const strongResource = resourceIndex
    .search(query, { fields: RESOURCE_CORE_FIELDS })
    .some((h) => isStrongMatch(h.queryTerms.length, total));
  const match =
    strong.length > 0 || strongResource ? "strong" : hits.length > 0 ? "related" : "none";

  return {
    query,
    match,
    // Without a close match, show only a few related answers and no resources:
    // a long list of loosely related items is what made visitors think the site
    // had misunderstood them.
    questions: ranked
      .slice(0, match === "strong" ? 10 : 5)
      .map((h) => pick(h, QUESTION_FIELDS) as QuestionHit),
    resources:
      match === "strong"
        ? resourceHits.slice(0, 12).map((h) => pick(h, RESOURCE_FIELDS) as ResourceHit)
        : [],
  };
}
