import { ArrowRight, ArrowUpRight, BookOpenText, ChevronRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { CrisisLine } from "@/components/crisis-line";
import { EvidenceCards } from "@/components/evidence-cards";
import { CategoryIcon } from "@/components/icons";
import { LanguageNotes } from "@/components/language-notes";
import { ResourceCard, type ResourceCardData } from "@/components/resource-card";
import { ReviewStatus } from "@/components/review-status";
import { showSamplePages } from "@/lib/samples";
import { ROLE_LABELS } from "@/lib/question-page";
import type { QuestionPageData } from "@/server/services/questions";

const SECTION_INTROS = {
  go_deeper: "Longer treatments for when you want more.",
  objection: "Strong challenges, and how people have responded.",
  other_view: "Thoughtful voices from other points of view.",
} as const;

const PASSAGE_PAGE = /^\/passages\/([a-z0-9-]+)$/;

/**
 * Everything on a question page. Shared by the real pages, the sample reviewed answer and
 * drafts. A draft's new passages have no page yet, so `passageHref` can point elsewhere.
 */
export function QuestionArticle({
  q,
  passageHref = (slug) => `/passages/${slug}`,
}: {
  q: QuestionPageData;
  passageHref?: (slug: string) => string;
}) {
  const { startHere, goDeeper, objection, otherView } = q.resources;
  const answerHref = (href: string) => {
    const passage = PASSAGE_PAGE.exec(href)?.[1];
    return passage ? passageHref(passage) : href;
  };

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
                  href={q.categorySlug ? `/topics/${q.categorySlug}` : "/questions"}
                  className="hover:text-foreground inline-flex items-center gap-1.5"
                >
                  <CategoryIcon slug={q.categorySlug} className="size-4" />
                  {q.categoryName ?? "Questions"}
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">{q.title}</h1>
          {/* Other ways people word it. Shown, not only searched, so search engines can
              match those wordings to this page honestly: readers see the same text. */}
          {q.alsoAsked.length > 0 && (
            <p className="text-muted-foreground mt-3 text-sm">
              <span className="font-medium">Also asked:</span> {q.alsoAsked.join(" · ")}
            </p>
          )}
          {/* The review label shows once per question, here, and only in the minister demo. */}
          {showSamplePages() && (
            <div className="mt-4">
              <ReviewStatus review={q.review} />
            </div>
          )}

          <div className="border-highlight bg-card mt-8 rounded-2xl border-l-4 p-6 shadow-sm">
            <p className="text-highlight-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
              The short answer
            </p>
            <p className="text-lg leading-relaxed">
              {q.answerParts.map((part, i) =>
                part.kind === "link" ? (
                  <Link
                    key={i}
                    href={answerHref(part.href)}
                    className="text-primary decoration-highlight underline underline-offset-4 hover:decoration-2"
                  >
                    {part.text}
                  </Link>
                ) : part.kind === "strong" ? (
                  <strong key={i} className="font-semibold">
                    {part.text}
                  </strong>
                ) : (
                  part.text
                ),
              )}
            </p>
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
          {q.crisisLine && <CrisisLine />}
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
                      href={passageHref(v.contextPageSlug)}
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

        <LanguageNotes notes={q.languageNotes} />

        <EvidenceCards items={q.evidence} />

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

        <aside className="bg-night text-night-foreground rounded-2xl border p-8">
          <p className="font-heading text-2xl font-semibold">Keep knocking</p>
          <p className="mt-2 max-w-xl leading-relaxed opacity-85">
            This answer is a starting point, not the last word. Read the Scriptures for yourself,
            follow the original teachers, and talk it over with people at a local church.
          </p>
          <Link
            href="/questions"
            className="bg-night-foreground text-night mt-5 inline-flex rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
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
