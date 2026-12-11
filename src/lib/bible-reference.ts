/**
 * Parses what someone types into the Bible lookup box, e.g. "John 3:16",
 * "jn 3", "1 Cor 13:4-7", "Psalm 23" or "1john 4.8". Pure, so it is easy to
 * unit test and can run in the browser.
 */
import { BIBLE_BOOKS, type BibleBook } from "@/content/bible-books";

export type ParsedReference = {
  book: BibleBook;
  chapter: number;
  verse: number | null;
  verseEnd: number | null;
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/\./g, " ")
    .replace(/^(i{1,3})\s+/, (_, r: string) => `${r.length} `) // "II Kings" -> "2 kings"
    .replace(/^([123])\s*(?=[a-z])/, "$1 ") // "1john" -> "1 john"
    .replace(/\s+/g, " ")
    .trim();

const lookup = new Map<string, BibleBook>();
for (const b of BIBLE_BOOKS) {
  for (const key of [b.name, b.slug.replace(/-/g, " "), b.bsbName, ...b.aliases]) {
    lookup.set(normalize(key), b);
  }
}

/** The book for a name, slug or abbreviation ("jn", "1 cor"), or null. */
export function findBook(name: string): BibleBook | null {
  return lookup.get(normalize(name)) ?? null;
}

/** Returns null when the book isn't recognized or the numbers are missing. */
export function parseReference(input: string): ParsedReference | null {
  // A trailing ":" (left by picking a chapter suggestion) means the whole chapter.
  input = input.trim().replace(/:+$/, "");
  const match = normalize(input).match(/^(.+?)\s*(\d+)(?:\s*[:.\s]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
  if (!match) {
    // A book name on its own goes to chapter 1.
    const book = lookup.get(normalize(input));
    return book ? { book, chapter: 1, verse: null, verseEnd: null } : null;
  }
  const [, name, chapter, verse, verseEnd] = match;
  const book = lookup.get(name.trim());
  if (!book) return null;
  return {
    book,
    chapter: Number(chapter),
    verse: verse ? Number(verse) : null,
    verseEnd: verseEnd ? Number(verseEnd) : null,
  };
}

/** The reader URL for a parsed reference, e.g. /bible/john/3#v16. */
export function referenceHref(ref: ParsedReference): string {
  return `/bible/${ref.book.slug}/${ref.chapter}${verseHash(ref.verse, ref.verseEnd)}`;
}

/** "#v16" for one verse, "#v16-18" for a range, "" for a whole chapter. */
export function verseHash(verse: number | null, verseEnd?: number | null): string {
  if (!verse) return "";
  return verseEnd && verseEnd > verse ? `#v${verse}-${verseEnd}` : `#v${verse}`;
}

/** Reads a verseHash back: "#v16-18" → { from: 16, to: 18 }. Null if it isn't one. */
export function parseVerseHash(hash: string): { from: number; to: number } | null {
  const m = /^#v(\d+)(?:-(\d+))?$/.exec(hash);
  if (!m) return null;
  const from = Number(m[1]);
  const to = m[2] ? Number(m[2]) : from;
  return to >= from ? { from, to } : null;
}
