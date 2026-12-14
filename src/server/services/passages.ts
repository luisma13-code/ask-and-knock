import "server-only";
import { getBook } from "@/content/bible-books";
import { toReview } from "@/lib/review";
import { passageId } from "@/lib/youversion";
import { content } from "@/server/content/source";
import { getEvidence } from "./evidence";
import { canCompareTranslations } from "./translations";

/** Reads for the "Read in context" pages. */

export async function listPublishedPassageSlugs(): Promise<string[]> {
  return (await content.listPassages()).map((p) => p.slug);
}

export async function getPublishedPassageBySlug(slug: string) {
  const p = await content.getPassage(slug);
  if (!p) return null;
  const book = getBook(p.book)!;
  // Questions that quote a verse from this passage, for "Where this passage comes up".
  const questions = (await content.listQuestions())
    .filter((q) => q.verses.some((v) => v.context_page_slug === p.slug))
    .map((q) => ({ slug: q.slug, title: q.question }));

  return {
    slug: p.slug,
    reference: p.reference,
    book: { slug: book.slug, name: book.name },
    chapter: p.chapter,
    focusVerses: p.focus_verses,
    verses: p.passage_verses,
    youVersionId: passageId(
      p.book,
      p.chapter,
      p.passage_verses[0].number,
      p.passage_verses.at(-1)!.number,
    ),
    canCompare: canCompareTranslations(),
    evidence: await getEvidence(p.evidence),
    notes: p.study_notes.map((n) => ({
      sourceName: n.source_name,
      sourceTitle: n.source_title,
      sourceUrl: n.source_url,
      text: n.text,
    })),
    review: toReview(p),
    questions,
  };
}
