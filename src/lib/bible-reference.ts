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

/** Returns null when the book isn't recognized or the numbers are missing. */
export function parseReference(input: string): ParsedReference | null {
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
  return `/bible/${ref.book.slug}/${ref.chapter}${ref.verse ? `#v${ref.verse}` : ""}`;
}
