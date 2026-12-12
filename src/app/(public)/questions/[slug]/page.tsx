import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QuestionArticle } from "@/components/question-article";
import { getPublishedQuestionBySlug, listPublishedQuestions } from "@/server/services/questions";

/**
 * Question page: short answer, a featured "Start here" resource, then the
 * other sections. Every question is rendered to static HTML at build time.
 */
export async function generateStaticParams() {
  const questions = await listPublishedQuestions();
  return questions.map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/questions/[slug]">): Promise<Metadata> {
  const q = await getPublishedQuestionBySlug((await params).slug);
  return q ? { title: q.title, description: q.shortAnswer.slice(0, 160) } : {};
}

export default function QuestionPage({ params }: PageProps<"/questions/[slug]">) {
  return (
    <Suspense fallback={<QuestionSkeleton />}>
      <QuestionContent params={params} />
    </Suspense>
  );
}

async function QuestionContent({ params }: Pick<PageProps<"/questions/[slug]">, "params">) {
  const { slug } = await params;
  const q = await getPublishedQuestionBySlug(slug);
  if (!q) notFound();

  return <QuestionArticle q={q} />;
}

function QuestionSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6" aria-hidden>
      <div className="bg-muted h-12 w-3/4 animate-pulse rounded-lg" />
      <div className="bg-muted h-32 animate-pulse rounded-2xl" />
      <div className="bg-muted h-48 animate-pulse rounded-2xl" />
    </div>
  );
}
