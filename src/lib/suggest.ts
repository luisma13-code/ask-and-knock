/**
 * Type-ahead matching for the question search box. Runs in the browser, so it
 * stays tiny: a question matches when every word typed is the start of some
 * word in its title or category ("resur" finds "Is the resurrection
 * historical?"). Title matches rank first, then the original order.
 */
export type Suggestion = { slug: string; title: string; categoryName: string | null };

const STOP = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "do",
  "does",
  "did",
  "can",
  "of",
  "to",
  "why",
  "how",
  "what",
  "who",
  "where",
  "when",
]);

const words = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

export function suggestQuestions(query: string, all: Suggestion[], limit = 6): Suggestion[] {
  const typed = words(query);
  const terms = typed.filter((w) => !STOP.has(w));
  // Only stop words so far ("why is"): keep the last one as a prefix so "wh" still works.
  const needles = terms.length > 0 ? terms : typed.slice(-1);
  if (needles.length === 0 || needles.join("").length < 2) return [];

  const ranked: { s: Suggestion; score: number; i: number }[] = [];
  all.forEach((s, i) => {
    const title = words(s.title);
    const category = words(s.categoryName ?? "");
    let score = 0;
    for (const n of needles) {
      if (title.some((w) => w.startsWith(n))) score += 2;
      else if (category.some((w) => w.startsWith(n))) score += 1;
      else return;
    }
    ranked.push({ s, score, i });
  });
  return ranked
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((r) => r.s);
}

export type BookSuggestion = { slug: string; name: string };

/**
 * Book names for the Bible lookup while the reader is still typing the book
 * ("jo" → Joshua, Job, Joel, Jonah, John, 1 John…). Once a chapter number
 * follows the name ("John 3"), there is nothing left to suggest.
 */
export function suggestBooks(
  query: string,
  books: readonly { slug: string; name: string; aliases: readonly string[] }[],
  limit = 6,
): BookSuggestion[] {
  const q = query.toLowerCase().replace(/\s+/g, " ").trimStart();
  // Letters (with an optional leading 1/2/3) and nothing after the book yet.
  if (!/^([1-3] ?)?[a-z][a-z ]*$/.test(q) || q.trim().length < 1) return [];
  const squash = (s: string) => s.replace(/ /g, "");
  const needle = squash(q);
  const starts: BookSuggestion[] = [];
  const later: BookSuggestion[] = [];
  for (const b of books) {
    const name = b.name.toLowerCase();
    if (q.trim() === name) continue; // already typed in full
    if ([name, ...b.aliases].some((n) => squash(n).startsWith(needle))) {
      starts.push({ slug: b.slug, name: b.name });
    } else if (/^[1-3] /.test(name) && squash(name.slice(2)).startsWith(needle)) {
      // "jo" also offers 1 John, 2 John, 3 John after the plain matches.
      later.push({ slug: b.slug, name: b.name });
    }
  }
  return [...starts, ...later].slice(0, limit);
}

export type ReferenceSuggestion = {
  kind: "book" | "chapter" | "verse";
  /** What goes in the box when picked, e.g. "John ", "John 3:", "John 3:16". */
  value: string;
  label: string;
  hint?: string;
};

/**
 * Suggestions for the Bible lookup, one step at a time:
 *   "jo"       → books   (John, Job, …)        picking fills "John "
 *   "John 1"   → chapters (John 1, John 10…)   picking fills "John 1:"
 *   "John 3:1" → verses  (John 3:1, 3:10…)     picking opens the verse
 * `counts` is verses per chapter for each book slug (src/content/verse-counts.json).
 */
export function suggestReference(
  query: string,
  books: readonly { slug: string; name: string; aliases: readonly string[] }[],
  findBook: (name: string) => { slug: string; name: string } | null,
  counts: Record<string, number[]>,
  limit = 8,
): ReferenceSuggestion[] {
  const verseMode = /^(.+?)\s+(\d+)\s*:\s*(\d*)$/.exec(query.trim());
  if (verseMode) {
    const [, name, ch, typed] = verseMode;
    const book = findBook(name);
    const total = book ? counts[book.slug]?.[Number(ch) - 1] : undefined;
    if (!book || !total) return [];
    return numbersStartingWith(typed, total, limit).map((v) => ({
      kind: "verse",
      value: `${book.name} ${ch}:${v}`,
      label: `${book.name} ${ch}:${v}`,
    }));
  }

  // "John " or "John 1": the book is complete once a space or digit follows it.
  const chapterMode = /^(.+?)\s+(\d*)$/.exec(query.replace(/^\s+/, ""));
  if (chapterMode) {
    const [, name, typed] = chapterMode;
    const book = findBook(name);
    const chapters = book ? counts[book.slug] : undefined;
    if (book && chapters && (typed || query.endsWith(" "))) {
      return numbersStartingWith(typed, chapters.length, limit).map((c) => ({
        kind: "chapter",
        value: `${book.name} ${c}:`,
        label: `${book.name} ${c}`,
        hint: `${chapters[c - 1]} verses`,
      }));
    }
  }

  return suggestBooks(query, books, limit).map((b) => ({
    kind: "book",
    value: `${b.name} `,
    label: b.name,
    hint: `${counts[b.slug]?.length ?? 0} chapters`,
  }));
}

/** 1..max whose digits start with `typed` ("" → 1, 2, 3…; "1" → 1, 10, 11…). */
function numbersStartingWith(typed: string, max: number, limit: number): number[] {
  const out: number[] = [];
  for (let n = 1; n <= max && out.length < limit; n++) {
    if (String(n).startsWith(typed)) out.push(n);
  }
  return out;
}
