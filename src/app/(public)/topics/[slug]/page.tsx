import { ArrowRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageLoadingSpace } from "@/components/page-loading";
import { SuggestPrompt } from "@/components/suggest-prompt";
import { CATEGORIES } from "@/content/categories";
import { SITE } from "@/lib/site";
import { topicStructuredData } from "@/lib/structured-data";
import { getTopic, listTopics } from "@/server/services/topics";

/**
 * One topic, e.g. /topics/science-and-faith: a short intro, then every question in
 * it with the opening of its answer. Gives search engines a page for broad searches
 * ("questions about science and faith") that links to each answer.
 */
export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const topic = await getTopic((await params).slug);
  if (!topic) return {};
  const title = `${topic.name}: questions and answers`;
  const path = `/topics/${topic.slug}`;
  return {
    title,
    description: topic.intro,
    alternates: { canonical: path },
    openGraph: { type: "website", title, description: topic.intro, url: path, siteName: SITE.name },
  };
}

export default function TopicPage({ params }: PageProps<"/topics/[slug]">) {
  return (
    <Suspense fallback={<PageLoadingSpace />}>
      <TopicContent params={params} />
    </Suspense>
  );
}

async function TopicContent({ params }: Pick<PageProps<"/topics/[slug]">, "params">) {
  const [topic, topics] = await Promise.all([getTopic((await params).slug), listTopics()]);
  if (!topic) notFound();
  const others = topics.filter((t) => t.slug !== topic.slug && t.count > 0);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <JsonLd data={topicStructuredData(topic)} />
      <nav aria-label="Breadcrumb" className="text-muted-foreground mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/questions" className="hover:text-foreground">
              Questions
            </Link>
          </li>
          <ChevronRight className="size-4" aria-hidden />
          <li aria-current="page">{topic.name}</li>
        </ol>
      </nav>

      <h1 className="flex items-center gap-3 text-4xl font-semibold sm:text-5xl">
        <span className="bg-primary/10 text-primary arch grid size-12 shrink-0 place-items-center">
          <CategoryIcon slug={topic.slug} className="size-6" />
        </span>
        {topic.name}
      </h1>
      <p className="text-muted-foreground mt-4 text-lg">{topic.intro}</p>

      <h2 className="mt-10 text-2xl font-semibold">
        {topic.questions.length} {topic.questions.length === 1 ? "question" : "questions"}
      </h2>
      <ul className="bg-card mt-4 divide-y rounded-2xl border">
        {topic.questions.map((q) => (
          <li key={q.slug}>
            <Link
              href={`/questions/${q.slug}`}
              className="group hover:bg-secondary flex items-start justify-between gap-3 px-5 py-4 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
            >
              <span>
                <span className="font-medium">{q.title}</span>
                <span className="text-muted-foreground mt-1 block text-sm">{q.teaser}</span>
              </span>
              <ArrowRight
                className="text-muted-foreground group-hover:text-primary mt-1 size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <SuggestPrompt />
      </div>

      <nav aria-labelledby="other-topics" className="mt-12">
        <h2 id="other-topics" className="mb-3 text-lg font-semibold">
          Other topics
        </h2>
        <ul className="flex flex-wrap gap-2 text-sm">
          {others.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/topics/${t.slug}`}
                className="bg-card hover:border-primary/40 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 transition-colors"
              >
                <CategoryIcon slug={t.slug} className="size-4" />
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
