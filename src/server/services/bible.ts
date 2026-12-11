import "server-only";
import { BIBLE_BOOKS, getBook } from "@/content/bible-books";
import { toReview } from "@/lib/review";
import { allChapters, chapterCount, getChapter } from "@/server/content/bible";
import { readBooks } from "@/server/content/files";
import { content } from "@/server/content/source";

/** Reads for the Read the Bible pages. */

export function listBibleBooks() {
  const withCounts = BIBLE_BOOKS.map((b) => ({ ...b, chapters: chapterCount(b.slug) }));
  return {
    old: withCounts.filter((b) => b.testament === "old"),
    new: withCounts.filter((b) => b.testament === "new"),
  };
}

export function listBibleChapterParams() {
  return allChapters();
}

/** Intro study notes for a book, if its file exists and is published. */
export function getBookNotes(bookSlug: string) {
  const file = readBooks().find((b) => b.slug === bookSlug && b.status === "published");
  if (!file) return null;
  return {
    notes: file.study_notes.map((n) => ({
      sourceName: n.source_name,
      sourceTitle: n.source_title,
      sourceUrl: n.source_url,
      text: n.text,
    })),
    review: toReview(file),
  };
}

export function getBookOverview(bookSlug: string) {
  const book = getBook(bookSlug);
  if (!book) return null;
  return { book, chapters: chapterCount(bookSlug), notes: getBookNotes(bookSlug) };
}

/** A chapter of the reader, with the book's notes and any curated passages in it. */
export async function getBibleChapter(bookSlug: string, chapter: number) {
  const ch = getChapter(bookSlug, chapter);
  if (!ch) return null;
  const passages = (await content.listPassages())
    .filter((p) => p.book === bookSlug && p.chapter === chapter)
    .map((p) => ({ slug: p.slug, reference: p.reference }));
  return { ...ch, bookNotes: getBookNotes(bookSlug), passages };
}
