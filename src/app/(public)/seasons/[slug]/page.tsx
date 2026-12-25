import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageLoadingSpace } from "@/components/page-loading";
import { SeasonBanner } from "@/components/season-panel";
import { ShareButton } from "@/components/share-button";
import { seasonShortPath } from "@/content/seasons";
import { SITE } from "@/lib/site";
import { getSeasonBySlug, listSeasonSlugs } from "@/server/services/seasons";

/**
 * Every question of one season, e.g. /seasons/christmas. The page is online all
 * year at the same address; only the home page's link to it comes and goes.
 */
export async function generateStaticParams() {
  return (await listSeasonSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/seasons/[slug]">): Promise<Metadata> {
  const data = await getSeasonBySlug((await params).slug);
  if (!data) return {};
  const title = `${data.season.name} questions`;
  const description = `Short, cited answers to questions ${data.season.display === "light" ? "for" : "about"} ${data.season.name}, with Bible verses and trusted resources.`;
  const path = `/seasons/${data.season.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", title, description, url: path, siteName: SITE.name },
  };
}

export default function SeasonPage({ params }: PageProps<"/seasons/[slug]">) {
  return (
    <Suspense fallback={<PageLoadingSpace />}>
      <SeasonContent params={params} />
    </Suspense>
  );
}

async function SeasonContent({ params }: Pick<PageProps<"/seasons/[slug]">, "params">) {
  const data = await getSeasonBySlug((await params).slug);
  if (!data) notFound();
  const { season, questions } = data;

  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 sm:pt-12">
      <SeasonBanner season={season} label={season.name} headingLevel="h1" />
      <div className="mt-12 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">{season.name} questions</h2>
        <ShareButton
          title={season.heading}
          url={`${SITE.url}${seasonShortPath(season.slug)}`}
          imagePath={`/seasons/${season.slug}/story.png`}
        />
      </div>
      <p className="text-muted-foreground mt-2">
        Each has a short answer, Bible verses and a few trusted resources.
      </p>
      <ul className="bg-card mt-5 divide-y rounded-2xl border">
        {questions.map((q) => (
          <li key={q.id}>
            <Link
              href={`/questions/${q.slug}`}
              className="group hover:bg-secondary flex items-center justify-between gap-3 px-5 py-3.5 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
            >
              <span>{q.title}</span>
              <ArrowRight
                className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/questions"
        className="text-primary mt-6 inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
      >
        Explore every topic
        <ArrowRight className="size-4 shrink-0" aria-hidden />
      </Link>
    </div>
  );
}
