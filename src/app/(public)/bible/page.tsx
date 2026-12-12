import type { Metadata } from "next";
import Link from "next/link";
import { BibleLookup } from "@/components/bible-lookup";
import { listBibleBooks } from "@/server/services/bible";

export const metadata: Metadata = {
  title: "Read the Bible",
  description: "Read any book and chapter of the Bible (Berean Standard Bible), with study notes.",
  alternates: { canonical: "/bible" },
};

export default function BiblePage() {
  const books = listBibleBooks();
  return (
    <div>
      <section className="relative z-10 border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_25rem_at_50%_-20%,var(--highlight-soft),transparent_70%)]"
        />
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-14 pb-12 text-center sm:px-6">
          <h1 className="text-4xl font-semibold sm:text-5xl">Read the Bible</h1>
          <p className="text-muted-foreground mt-4 max-w-xl text-lg">
            Pick a book, or go straight to a passage. Each chapter comes with short, cited notes on
            its background.
          </p>
          <div className="mt-8 w-full max-w-xl">
            <BibleLookup />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-12 sm:px-6">
        <Testament id="old" title="Old Testament" books={books.old} />
        <Testament id="new" title="New Testament" books={books.new} />
        <p className="text-muted-foreground text-sm">
          Scripture text: the Berean Standard Bible (BSB), dedicated to the public domain.
        </p>
      </div>
    </div>
  );
}

function Testament({
  id,
  title,
  books,
}: {
  id: string;
  title: string;
  books: ReturnType<typeof listBibleBooks>["old"];
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-5 text-2xl font-semibold">
        {title}
      </h2>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {books.map((b) => (
          <li key={b.slug}>
            <Link
              href={`/bible/${b.slug}`}
              className="bg-card hover:border-primary/40 flex items-baseline justify-between gap-2 rounded-xl border px-4 py-3 transition-colors"
            >
              <span className="font-medium">{b.name}</span>
              <span className="text-muted-foreground text-xs">{b.chapters}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
