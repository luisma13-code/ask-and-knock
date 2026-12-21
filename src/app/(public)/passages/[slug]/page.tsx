import { ArrowRight, ArrowUpRight, BookOpenText, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { PageLoadingSpace } from "@/components/page-loading";
import { CompareTranslations } from "@/components/compare-translations";
import { EvidenceCards } from "@/components/evidence-cards";
import { StudyNotes } from "@/components/study-notes";
import { verseHash } from "@/lib/bible-reference";
import { breadcrumbStructuredData } from "@/lib/structured-data";
import { cn } from "@/lib/utils";
import { BSB_ID, readUrl } from "@/lib/youversion";
import { getPublishedPassageBySlug, listPublishedPassageSlugs } from "@/server/services/passages";

/** "Read in context": the passage around a quoted verse, with cited study notes. */
export async function generateStaticParams() {
  return (await listPublishedPassageSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/passages/[slug]">): Promise<Metadata> {
  const p = await getPublishedPassageBySlug((await params).slug);
  if (!p) return {};
  return {
    title: `${p.reference} in context`,
    description: `Read ${p.reference} (Berean Standard Bible) with the verses around it and short notes from classic commentaries.`,
    alternates: { canonical: `/passages/${p.slug}` },
  };
}

// Params are awaited inside Suspense so the static shell can prerender and
// client navigations stay instant (Cache Components + Partial Prefetching).
export default function PassagePage({ params }: PageProps<"/passages/[slug]">) {
  return (
    <Suspense fallback={<PageLoadingSpace />}>
      <PassageContent params={params} />
    </Suspense>
  );
}

async function PassageContent({ params }: Pick<PageProps<"/passages/[slug]">, "params">) {
  const p = await getPublishedPassageBySlug((await params).slug);
  if (!p) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <JsonLd
        data={breadcrumbStructuredData([
          { name: "Bible", path: "/bible" },
          { name: p.book.name, path: `/bible/${p.book.slug}` },
          { name: p.reference, path: `/passages/${p.slug}` },
        ])}
      />
      <nav aria-label="Breadcrumb" className="text-muted-foreground mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/bible" className="hover:text-foreground">
              Bible
            </Link>
          </li>
          <ChevronRight className="size-4" aria-hidden />
          <li>
            <Link href={`/bible/${p.book.slug}`} className="hover:text-foreground">
              {p.book.name}
            </Link>
          </li>
          <ChevronRight className="size-4" aria-hidden />
          <li aria-current="page">{p.reference}</li>
        </ol>
      </nav>

      <p className="text-highlight-foreground text-xs font-semibold tracking-wider uppercase">
        Read in context
      </p>
      <h1 className="mt-1 text-4xl font-semibold sm:text-5xl">{p.reference}</h1>
      <p className="text-muted-foreground mt-2 text-sm">Berean Standard Bible</p>

      <div className="mt-8 space-y-1 text-lg leading-relaxed">
        {p.verses.map((v) => {
          const focus = p.focusVerses.includes(v.number);
          return (
            <p
              key={v.number}
              id={`v${v.number}`}
              className={cn(
                "rounded-lg px-2 py-1",
                focus && "bg-highlight-soft ring-highlight/50 ring-1",
              )}
            >
              <sup className="text-highlight-foreground mr-1.5 text-xs font-semibold">
                {v.number}
              </sup>
              {focus ? <strong className="font-medium">{v.text}</strong> : v.text}
            </p>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
        <Link
          href={`/bible/${p.book.slug}/${p.chapter}${verseHash(p.verses[0]?.number ?? null, p.verses.at(-1)?.number)}`}
          className="text-primary inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
        >
          <BookOpenText className="size-4" aria-hidden />
          Read all of {p.book.name} {p.chapter}
        </Link>
        <a
          href={readUrl(BSB_ID, p.youVersionId)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
        >
          <ArrowUpRight className="size-4" aria-hidden />
          Read on YouVersion<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>

      <CompareTranslations slug={p.slug} passage={p.youVersionId} canLoad={p.canCompare} />

      {p.evidence.length > 0 && (
        <div className="mt-12">
          <EvidenceCards items={p.evidence} />
        </div>
      )}

      <div className="mt-12">
        <StudyNotes heading="Study notes" notes={p.notes} />
      </div>

      {p.questions.length > 0 && (
        <section aria-labelledby="questions" className="mt-12">
          <h2 id="questions" className="mb-3 text-xl font-semibold">
            Questions that quote this passage
          </h2>
          <ul className="space-y-2">
            {p.questions.map((q) => (
              <li key={q.slug}>
                <Link
                  href={`/questions/${q.slug}`}
                  className="bg-card hover:border-primary/40 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors"
                >
                  {q.title}
                  <ArrowRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
