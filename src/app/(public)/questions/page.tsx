import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CategoryIcon } from "@/components/icons";
import { SearchBox } from "@/components/search-box";
import { SuggestPrompt } from "@/components/suggest-prompt";
import { groupByCategory } from "@/lib/group-by-category";
import { SITE } from "@/lib/site";
import { listPublishedQuestions } from "@/server/services/questions";

export const metadata: Metadata = {
  title: "All questions",
  description: `Every question on ${SITE.name}, grouped by topic.`,
  alternates: { canonical: "/questions" },
};

/**
 * Every published question, grouped by topic. Each topic has an id (its
 * category slug), so a question page's breadcrumb can link straight to it.
 */
export default async function QuestionsPage() {
  const groups = groupByCategory(await listPublishedQuestions());
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      <section className="relative z-10 border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_25rem_at_50%_-20%,var(--highlight-soft),transparent_70%)]"
        />
        <div className="mx-auto max-w-3xl px-4 pt-14 pb-10 text-center sm:px-6">
          <p className="text-highlight-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
            Ask
          </p>
          <h1 className="text-4xl font-semibold sm:text-5xl">All questions</h1>
          <p className="text-muted-foreground mt-4 text-lg">
            {total} questions in {groups.length} topics. Each has a short answer, Bible verses and a
            few trusted resources.
          </p>
          <div className="mx-auto mt-8 max-w-xl text-left">
            <SearchBox />
          </div>
          <nav aria-label="Topics" className="mt-8">
            <ul className="flex flex-wrap justify-center gap-2 text-sm">
              {groups.map((g) => (
                <li key={g.slug}>
                  <a
                    href={`#${g.slug}`}
                    className="bg-card/70 hover:border-primary/40 hover:bg-card inline-flex items-center gap-1.5 rounded-full border px-3 py-1 transition-colors"
                  >
                    <CategoryIcon slug={g.slug} className="size-4" />
                    {g.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-12 px-4 pt-12 sm:px-6">
        {groups.map((g) => (
          <section
            key={g.slug}
            id={g.slug}
            aria-labelledby={`${g.slug}-heading`}
            className="scroll-mt-20"
          >
            <h2
              id={`${g.slug}-heading`}
              className="mb-4 flex items-center gap-3 text-2xl font-semibold"
            >
              <span className="bg-primary/10 text-primary arch grid size-10 place-items-center">
                <CategoryIcon slug={g.slug} className="size-5" />
              </span>
              <Link href={`/topics/${g.slug}`} className="hover:text-primary hover:underline">
                {g.name}
              </Link>
            </h2>
            <ul className="bg-card divide-y rounded-2xl border">
              {g.items.map((q) => (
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
          </section>
        ))}
        <SuggestPrompt />
      </div>
    </div>
  );
}
