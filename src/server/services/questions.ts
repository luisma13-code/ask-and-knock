import "server-only";
import { and, asc, desc, eq, lt } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import {
  category,
  creator,
  organization,
  question,
  questionResource,
  resource,
} from "@/server/db/schema";
import { groupByRole } from "@/lib/question-page";

/**
 * Question reads for public pages.
 * Every query filters on status = 'published' even though RLS also does, because
 * the server connects with a role that bypasses RLS (see drizzle/0002_rls.sql).
 */

export type QuestionSummary = {
  id: string;
  title: string;
  slug: string;
  categoryName: string | null;
  categorySlug: string | null;
};

export async function listPublishedQuestions(): Promise<QuestionSummary[]> {
  const db = getDb();
  return db
    .select({
      id: question.id,
      title: question.title,
      slug: question.slug,
      categoryName: category.name,
      categorySlug: category.slug,
    })
    .from(question)
    .leftJoin(category, eq(question.categoryId, category.id))
    .where(eq(question.status, "published"))
    .orderBy(asc(category.sortOrder), asc(question.title));
}

export async function getPublishedQuestionBySlug(slug: string) {
  const db = getDb();

  const [q] = await db
    .select({
      id: question.id,
      title: question.title,
      slug: question.slug,
      shortAnswer: question.shortAnswer,
      answerReviewedAt: question.answerReviewedAt,
      publishedAt: question.publishedAt,
      updatedAt: question.updatedAt,
      categoryName: category.name,
      categorySlug: category.slug,
    })
    .from(question)
    .leftJoin(category, eq(question.categoryId, category.id))
    .where(and(eq(question.slug, slug), eq(question.status, "published")))
    .limit(1);

  if (!q) return null;

  const links = await db
    .select({
      role: questionResource.role,
      rank: questionResource.rank,
      id: resource.id,
      title: resource.title,
      slug: resource.slug,
      url: resource.url,
      type: resource.type,
      summary: resource.summary,
      audience: resource.audience,
      durationMinutes: resource.durationMinutes,
      creatorName: creator.name,
      organizationName: organization.name,
    })
    .from(questionResource)
    .innerJoin(resource, eq(questionResource.resourceId, resource.id))
    .leftJoin(creator, eq(resource.creatorId, creator.id))
    .leftJoin(organization, eq(resource.organizationId, organization.id))
    .where(
      and(
        eq(questionResource.questionId, q.id),
        eq(resource.status, "published"),
        lt(resource.linkFailCount, 2),
      ),
    )
    .orderBy(asc(questionResource.rank));

  return { ...q, resources: groupByRole(links) };
}

/** Most recently published questions, for the home page. */
export async function listRecentQuestions(limit = 6): Promise<QuestionSummary[]> {
  const db = getDb();
  return db
    .select({
      id: question.id,
      title: question.title,
      slug: question.slug,
      categoryName: category.name,
      categorySlug: category.slug,
    })
    .from(question)
    .leftJoin(category, eq(question.categoryId, category.id))
    .where(eq(question.status, "published"))
    .orderBy(desc(question.publishedAt))
    .limit(limit);
}
