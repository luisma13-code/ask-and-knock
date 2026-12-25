import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { PageLoadingSpace } from "@/components/page-loading";
import { QuestionArticle } from "@/components/question-article";
import { shareDescription, SITE } from "@/lib/site";
import { answerStructuredData } from "@/lib/structured-data";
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
  if (!q) return {};
  const description = shareDescription(q.shortAnswer);
  const path = `/questions/${q.slug}`;
  return {
    title: q.title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "article", title: q.title, description, url: path, siteName: SITE.name },
  };
}

export default function QuestionPage({ params }: PageProps<"/questions/[slug]">) {
  return (
    <Suspense fallback={<PageLoadingSpace />}>
      <QuestionContent params={params} />
    </Suspense>
  );
}

async function QuestionContent({ params }: Pick<PageProps<"/questions/[slug]">, "params">) {
  const { slug } = await params;
  const q = await getPublishedQuestionBySlug(slug);
  if (!q) notFound();

  return (
    <>
      <JsonLd data={answerStructuredData(q)} />
      <QuestionArticle q={q} share />
    </>
  );
}
