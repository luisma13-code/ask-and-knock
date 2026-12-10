/**
 * Reads the Berean Standard Bible data imported by scripts/import-bsb.ts.
 * One JSON file per book, read on first use and kept in memory.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BIBLE_BOOKS, getBook, type BibleBook } from "@/content/bible-books";

type Verse = { v: number; t: string };
type BookData = { slug: string; name: string; chapters: Verse[][] };

const DATA_DIR = join(process.cwd(), "data", "bible", "bsb");
const books = new Map<string, BookData>();

function loadBook(slug: string): BookData | null {
  if (!getBook(slug)) return null;
  let data = books.get(slug);
  if (!data) {
    data = JSON.parse(readFileSync(join(DATA_DIR, `${slug}.json`), "utf8")) as BookData;
    books.set(slug, data);
  }
  return data;
}

export function chapterCount(slug: string): number {
  return loadBook(slug)?.chapters.length ?? 0;
}

export type Chapter = {
  book: BibleBook;
  chapter: number;
  /** Verse text is "" where the BSB omits a verse found only in later manuscripts. */
  verses: { number: number; text: string }[];
  previous: { book: BibleBook; chapter: number } | null;
  next: { book: BibleBook; chapter: number } | null;
};

export function getChapter(slug: string, chapter: number): Chapter | null {
  const data = loadBook(slug);
  const verses = data?.chapters[chapter - 1];
  if (!data || !verses || chapter < 1) return null;

  const book = getBook(slug)!;
  const index = BIBLE_BOOKS.indexOf(book);
  const prevBook = BIBLE_BOOKS[index - 1];
  const nextBook = BIBLE_BOOKS[index + 1];

  return {
    book,
    chapter,
    verses: verses.map((x) => ({ number: x.v, text: x.t })),
    previous:
      chapter > 1
        ? { book, chapter: chapter - 1 }
        : prevBook
          ? { book: prevBook, chapter: chapterCount(prevBook.slug) }
          : null,
    next:
      chapter < data.chapters.length
        ? { book, chapter: chapter + 1 }
        : nextBook
          ? { book: nextBook, chapter: 1 }
          : null,
  };
}

/** Every book and chapter, for building the static pages. */
export function allChapters(): { book: string; chapter: string }[] {
  return BIBLE_BOOKS.flatMap((b) =>
    Array.from({ length: chapterCount(b.slug) }, (_, i) => ({
      book: b.slug,
      chapter: String(i + 1),
    })),
  );
}

/** Text of verses `from`–`to` in one chapter, joined with spaces; null if out of range. */
export function getVerseText(
  slug: string,
  chapter: number,
  from: number,
  to = from,
): string | null {
  const ch = getChapter(slug, chapter);
  if (!ch) return null;
  const picked = ch.verses.filter((v) => v.number >= from && v.number <= to);
  if (picked.length !== to - from + 1) return null;
  return picked.map((v) => v.text).join(" ");
}
