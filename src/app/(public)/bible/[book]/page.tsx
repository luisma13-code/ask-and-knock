import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { PageLoadingSpace } from "@/components/page-loading";
import { BIBLE_BOOKS } from "@/content/bible-books";
import { StudyNotes } from "@/components/study-notes";
import { breadcrumbStructuredData } from "@/lib/structured-data";
import { getBookOverview } from "@/server/services/bible";

export function generateStaticParams() {
  return BIBLE_BOOKS.map((b) => ({ book: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/bible/[book]">): Promise<Metadata> {
  const overview = getBookOverview((await params).book);
  if (!overview) return {};
  const { name, slug } = overview.book;
  return {
    title: name,
    description: `Read the book of ${name} (Berean Standard Bible), chapter by chapter, with study notes.`,
    alternates: { canonical: `/bible/${slug}` },
  };
}

// Params are awaited inside Suspense so the static shell can prerender and
// client navigations stay instant (Cache Components + Partial Prefetching).
export default function BookPage({ params }: PageProps<"/bible/[book]">) {
  return (
    <Suspense fallback={<PageLoadingSpace />}>
      <BookContent params={params} />
    </Suspense>
  );
}

async function BookContent({ params }: Pick<PageProps<"/bible/[book]">, "params">) {
  const overview = getBookOverview((await params).book);
  if (!overview) notFound();
  const { book, chapters, notes } = overview;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <JsonLd
        data={breadcrumbStructuredData([
          { name: "Bible", path: "/bible" },
          { name: book.name, path: `/bible/${book.slug}` },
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
          <li aria-current="page">{book.name}</li>
        </ol>
      </nav>
      <h1 className="text-4xl font-semibold sm:text-5xl">{book.name}</h1>

      <section aria-labelledby="chapters" className="mt-8">
        <h2 id="chapters" className="mb-3 text-lg font-semibold">
          Chapters
        </h2>
        <ul className="grid grid-cols-6 gap-2 sm:grid-cols-10">
          {Array.from({ length: chapters }, (_, i) => (
            <li key={i}>
              <Link
                href={`/bible/${book.slug}/${i + 1}`}
                className="bg-card hover:border-primary/40 hover:text-primary grid h-11 place-items-center rounded-lg border text-sm font-medium transition-colors"
              >
                {i + 1}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {notes && (
        <div className="mt-12">
          <StudyNotes heading={`About ${book.name}`} notes={notes.notes} />
        </div>
      )}
    </div>
  );
}
