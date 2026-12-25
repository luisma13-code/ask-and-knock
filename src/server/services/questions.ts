import "server-only";
import { categoryName, categoryOrder } from "@/content/categories";
import { START_HERE_QUESTIONS } from "@/content/start-here";
import type { EvidenceFile, QuestionFile } from "@/content/schema";
import type { SeasonSlug } from "@/content/seasons";
import { parseAnswer, plainAnswer } from "@/lib/answer-text";
import { showsCrisisLine } from "@/lib/legal";
import { groupByRole } from "@/lib/question-page";
import { toReview } from "@/lib/review";
import { content, listSearchableQuestions } from "@/server/content/source";
import { getEvidence } from "./evidence";

/**
 * Question reads for public pages. Pages call these and never read content
 * files directly, so the storage behind them can change (files in v1, a
 * database in v2) without touching the pages.
 */

export type QuestionSummary = {
  id: string;
  title: string;
  slug: string;
  categoryName: string | null;
  categorySlug: string | null;
};

function toSummary(q: QuestionFile): QuestionSummary {
  return {
    id: q.slug,
    title: q.question,
    slug: q.slug,
    categoryName: categoryName(q.category),
    categorySlug: q.category,
  };
}

/**
 * Published questions, grouped in category order, then alphabetical. Optionally
 * one season's only. `forSearch` keeps search working if the database is down.
 */
export async function listPublishedQuestions({
  season,
  forSearch = false,
}: { season?: SeasonSlug; forSearch?: boolean } = {}): Promise<QuestionSummary[]> {
  const questions = await (forSearch ? listSearchableQuestions() : content.listQuestions());
  return questions
    .filter((q) => !season || q.seasons?.includes(season))
    .toSorted(
      (a, b) =>
        categoryOrder(a.category) - categoryOrder(b.category) ||
        a.question.localeCompare(b.question),
    )
    .map(toSummary);
}

/** The questions to start with on the home page, in their set order, with a short answer. */
export async function listStartHereQuestions() {
  const all = new Map((await content.listQuestions()).map((q) => [q.slug, q]));
  return START_HERE_QUESTIONS.map((slug) => all.get(slug))
    .filter((q): q is QuestionFile => q !== undefined)
    .map((q) => ({ ...toSummary(q), shortAnswer: plainAnswer(q.answer_summary) }));
}

export async function getPublishedQuestionBySlug(slug: string) {
  const q = await content.getQuestion(slug);
  return q && toQuestionPage(q);
}

/** What a question page shows. `draftEvidence` is for previewing finds that aren't published yet. */
export async function toQuestionPage(q: QuestionFile, draftEvidence: EvidenceFile[] = []) {
  // The file's order is the display order, so rank = position in the file.
  const links = q.resources.map((r, rank) => ({
    role: r.role,
    rank,
    id: r.slug,
    slug: r.slug,
    title: r.title,
    url: r.url,
    type: r.type,
    summary: r.summary,
    audience: r.audience,
    durationMinutes: r.duration_minutes,
    creatorName: r.creator,
    organizationName: r.organization,
  }));

  return {
    ...toSummary(q),
    shortAnswer: plainAnswer(q.answer_summary),
    answerParts: parseAnswer(q.answer_summary),
    seasons: q.seasons ?? [],
    crisisLine: showsCrisisLine(q),
    review: toReview(q),
    createdAt: q.created_at,
    updatedAt: q.updated_at,
    sources: q.sources,
    testsBox: q.tests_box ?? null,
    verses: q.verses.map((v) => ({
      reference: v.reference,
      translation: v.translation,
      text: v.text,
      contextPageSlug: v.context_page_slug,
    })),
    alsoAsked: q.also_asked ?? [],
    languageNotes: q.language_notes ?? [],
    evidence: await getEvidence(q.evidence, draftEvidence),
    related: q.related,
    resources: groupByRole(links),
  };
}

export type QuestionPageData = NonNullable<Awaited<ReturnType<typeof getPublishedQuestionBySlug>>>;
