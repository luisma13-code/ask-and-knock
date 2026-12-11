import { ArrowRight, ArrowUpRight, BookOpenText, ChevronRight, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/icons";
import { ResourceCard, type ResourceCardData } from "@/components/resource-card";
import { ROLE_LABELS } from "@/lib/question-page";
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

const SECTION_INTROS = {
  go_deeper: "Longer treatments for when you want more.",
  objection: "Strong challenges, and how people have responded.",
  other_view: "Thoughtful voices from other points of view.",
} as const;

async function QuestionContent({ params }: Pick<PageProps<"/questions/[slug]">, "params">) {
  const { slug } = await params;
  const q = await getPublishedQuestionBySlug(slug);
  if (!q) notFound();

  const { startHere, goDeeper, objection, otherView } = q.resources;

  return (
    <article>
      <header className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_25rem_at_20%_-20%,var(--highlight-soft),transparent_70%)]"
        />
        <div className="mx-auto max-w-3xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14">
          <nav aria-label="Breadcrumb" className="text-muted-foreground mb-6 text-sm">
            <ol className="flex flex-wrap items-center gap-1">
              <li>
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>
              </li>
              <ChevronRight className="size-4" aria-hidden />
              <li>
                <Link
                  href={`/questions#${q.categorySlug ?? ""}`}
                  className="hover:text-foreground inline-flex items-center gap-1.5"
                >
                  <CategoryIcon slug={q.categorySlug} className="size-4" />
                  {q.categoryName ?? "Questions"}
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">{q.title}</h1>

          <div className="border-highlight bg-card mt-8 rounded-2xl border-l-4 p-6 shadow-sm">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <p className="text-highlight-foreground text-xs font-semibold tracking-wider uppercase">
                The short answer
              </p>
              {!q.reviewedBy && (
                <span className="text-muted-foreground rounded-full border border-dashed px-2 py-0.5 text-xs">
                  Not yet reviewed
                </span>
              )}
            </div>
            <p className="text-lg leading-relaxed">{q.shortAnswer}</p>
            {q.sources.length > 0 && (
              <div className="mt-5 border-t pt-4">
                <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
                  Drawn from
                </p>
                <ul className="space-y-1 text-sm">
                  {q.sources.map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        rel="noopener"
                        className="text-highlight-foreground inline-flex items-start gap-1 font-medium hover:underline"
                      >
                        <span>
                          {s.name}: {s.title}
                        </span>
                        <ArrowUpRight className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-14 px-4 pt-12 sm:px-6">
        {q.verses.length > 0 && (
          <section aria-labelledby="verses" className="space-y-4">
            <h2 id="verses" className="inline-flex items-center gap-2 text-2xl font-semibold">
              <BookOpenText className="text-highlight size-5" aria-hidden />
              What the Bible says
            </h2>
            <ul className="space-y-3">
              {q.verses.map((v) => (
                <li key={v.reference} className="bg-card rounded-2xl border p-5 shadow-sm">
                  <blockquote className="font-heading text-lg leading-relaxed">{v.text}</blockquote>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p className="font-medium">
                      {v.reference}{" "}
                      <span className="text-muted-foreground font-normal">({v.translation})</span>
                    </p>
                    <Link
                      href={`/passages/${v.contextPageSlug}`}
                      className="text-primary inline-flex items-center gap-1 font-medium hover:underline"
                    >
                      Read in context
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {startHere && (
          <section aria-labelledby="start-here" className="space-y-4">
            <h2 id="start-here" className="inline-flex items-center gap-2 text-2xl font-semibold">
              <Sparkles className="text-highlight size-5" aria-hidden />
              {ROLE_LABELS.start_here}
            </h2>
            <ResourceCard resource={startHere as ResourceCardData} featured />
          </section>
        )}
        <Section
          id="go-deeper"
          title={ROLE_LABELS.go_deeper}
          intro={SECTION_INTROS.go_deeper}
          items={goDeeper}
        />
        <Section
          id="objections"
          title={ROLE_LABELS.objection}
          intro={SECTION_INTROS.objection}
          items={objection}
        />
        <Section
          id="other-views"
          title={ROLE_LABELS.other_view}
          intro={SECTION_INTROS.other_view}
          items={otherView}
        />

        {q.related.length > 0 && (
          <section aria-labelledby="related" className="space-y-4">
            <h2 id="related" className="text-2xl font-semibold">
              Related questions
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {q.related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/questions/${r.slug}`}
                    className="bg-card hover:border-primary/50 focus-visible:ring-ring flex items-center justify-between gap-3 rounded-xl border p-4 font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    {r.title}
                    <ArrowRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <aside className="bg-primary text-primary-foreground rounded-2xl p-8">
          <p className="font-heading text-2xl font-semibold">Keep exploring</p>
          <p className="mt-2 max-w-xl leading-relaxed opacity-85">
            These resources are a starting point. Read the Scriptures for yourself, follow the
            original teachers, and talk it over with people at a local church.
          </p>
          <Link
            href="/questions"
            className="bg-primary-foreground text-primary mt-5 inline-flex rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
          >
            Browse more questions
          </Link>
        </aside>
      </div>
    </article>
  );
}

function Section({
  id,
  title,
  intro,
  items,
}: {
  id: string;
  title: string;
  intro: string;
  items: ResourceCardData[];
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className="space-y-4">
      <div>
        <h2 id={id} className="text-2xl font-semibold">
          {title}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">{intro}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((r) => (
          <ResourceCard key={r.id} resource={r} />
        ))}
      </div>
    </section>
  );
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
