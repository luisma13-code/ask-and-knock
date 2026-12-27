import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { PageLoadingSpace } from "@/components/page-loading";
import { BibleLookup } from "@/components/bible-lookup";
import { StudyNotes } from "@/components/study-notes";
import { VerseHighlight } from "@/components/verse-highlight";
import { getTextNote } from "@/content/text-notes";
import { breadcrumbStructuredData } from "@/lib/structured-data";
import { chapterCompareLinks } from "@/lib/youversion";
import { getBibleChapter, listBibleChapterParams } from "@/server/services/bible";

/** Every chapter of the Bible (1,189 pages) is rendered at build time. */
export function generateStaticParams() {
  return listBibleChapterParams();
}

async function load(params: PageProps<"/bible/[book]/[chapter]">["params"]) {
  const { book, chapter } = await params;
  const n = Number(chapter);
  return Number.isInteger(n) ? await getBibleChapter(book, n) : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/bible/[book]/[chapter]">): Promise<Metadata> {
  const ch = await load(params);
  if (!ch) return {};
  return {
    title: `${ch.book.name} ${ch.chapter}`,
    description: `Read ${ch.book.name} chapter ${ch.chapter} in the Berean Standard Bible.`,
    alternates: { canonical: `/bible/${ch.book.slug}/${ch.chapter}` },
  };
}

// Params are awaited inside Suspense so the static shell can prerender and
// client navigations stay instant (Cache Components + Partial Prefetching).
export default function ChapterPage({ params }: PageProps<"/bible/[book]/[chapter]">) {
  return (
    <Suspense fallback={<PageLoadingSpace />}>
      <ChapterContent params={params} />
    </Suspense>
  );
}

const verseLabel = ({ from, to }: { from: number; to: number }) =>
  from === to ? `verse ${from}` : `verses ${from}–${to}`;

async function ChapterContent({ params }: Pick<PageProps<"/bible/[book]/[chapter]">, "params">) {
  const ch = await load(params);
  if (!ch) notFound();
  const title = `${ch.book.name} ${ch.chapter}`;
  const compareLinks = chapterCompareLinks(ch.book.slug, ch.chapter, ch.verses.at(-1)?.number ?? 1);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <JsonLd
        data={breadcrumbStructuredData([
          { name: "Bible", path: "/bible" },
          { name: ch.book.name, path: `/bible/${ch.book.slug}` },
          { name: `Chapter ${ch.chapter}`, path: `/bible/${ch.book.slug}/${ch.chapter}` },
        ])}
      />
      <nav aria-label="Breadcrumb" className="text-muted-foreground mb-6 text-sm">
        <ol className="flex items-center gap-1">
          <li>
            <Link href="/bible" className="hover:text-foreground">
              Bible
            </Link>
          </li>
          <ChevronRight className="size-4" aria-hidden />
          <li>
            <Link href={`/bible/${ch.book.slug}`} className="hover:text-foreground">
              {ch.book.name}
            </Link>
          </li>
          <ChevronRight className="size-4" aria-hidden />
          <li aria-current="page">Chapter {ch.chapter}</li>
        </ol>
      </nav>

      <div className="mb-8">
        <BibleLookup />
      </div>

      <article aria-labelledby="chapter-title">
        <h1 id="chapter-title" className="text-4xl font-semibold sm:text-5xl">
          {title}
        </h1>
        <p className="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span>Berean Standard Bible</span>
          {compareLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
            >
              {compareLinks.length === 1
                ? "Compare translations on YouVersion"
                : `Compare ${verseLabel(link)} on YouVersion`}
              <ArrowUpRight className="size-3.5" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
        </p>

        <VerseHighlight className="mt-8 space-y-1 text-lg leading-relaxed">
          {ch.verses.map((v) => (
            <Fragment key={v.number}>
              <TextNote text={getTextNote(ch.book.slug, ch.chapter, v.number)} />
              <p
                id={`v${v.number}`}
                className="target:bg-highlight-soft target:ring-highlight/50 data-highlighted:bg-highlight-soft data-highlighted:ring-highlight/50 scroll-mt-24 rounded-lg px-2 py-1 target:ring-1 data-highlighted:ring-1"
              >
                <sup className="text-highlight-foreground mr-1.5 text-xs font-semibold">
                  {v.number}
                </sup>
                {v.text || (
                  <span className="text-muted-foreground text-base italic">
                    This verse is found only in later manuscripts, so the BSB leaves it out of the
                    main text.
                  </span>
                )}
              </p>
            </Fragment>
          ))}
        </VerseHighlight>
      </article>

      <nav aria-label="Chapters" className="mt-10 flex items-center justify-between gap-4 text-sm">
        {ch.previous ? (
          <Link
            href={`/bible/${ch.previous.book.slug}/${ch.previous.chapter}`}
            className="bg-card hover:border-primary/40 inline-flex items-center gap-1 rounded-full border px-4 py-2 font-medium"
          >
            <ChevronLeft className="size-4" aria-hidden />
            {ch.previous.book.name} {ch.previous.chapter}
          </Link>
        ) : (
          <span />
        )}
        {ch.next && (
          <Link
            href={`/bible/${ch.next.book.slug}/${ch.next.chapter}`}
            className="bg-card hover:border-primary/40 inline-flex items-center gap-1 rounded-full border px-4 py-2 font-medium"
          >
            {ch.next.book.name} {ch.next.chapter}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        )}
      </nav>

      {ch.passages.length > 0 && (
        <section aria-labelledby="in-context" className="mt-12">
          <h2 id="in-context" className="mb-3 text-xl font-semibold">
            Read in context
          </h2>
          <ul className="flex flex-wrap gap-2">
            {ch.passages.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/passages/${p.slug}`}
                  className="bg-card hover:border-primary/40 inline-block rounded-full border px-4 py-2 text-sm"
                >
                  {p.reference} with study notes
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ch.bookNotes && (
        <div className="mt-12">
          <StudyNotes heading={`About ${ch.book.name}`} notes={ch.bookNotes.notes} />
        </div>
      )}
    </div>
  );
}

/** Says when a passage isn't in the earliest manuscripts. Shown just above its first verse. */
function TextNote({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <aside
      aria-label="About this passage"
      className="border-highlight bg-card my-4 rounded-lg border-l-4 px-4 py-3 text-base"
    >
      {text}{" "}
      <Link
        href="/questions/why-are-some-verses-missing-from-newer-bibles"
        className="text-primary underline underline-offset-4"
      >
        Why are some verses missing from newer Bibles?
      </Link>
    </aside>
  );
}
