import { ArrowRight, SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageLoadingSpace } from "@/components/page-loading";
import { ResourceCard } from "@/components/resource-card";
import { SearchBox } from "@/components/search-box";
import { SuggestPrompt } from "@/components/suggest-prompt";
import { contactHref } from "@/lib/contact";
import { SITE } from "@/lib/site";
import { listPublishedQuestions } from "@/server/services/questions";
import { normalizeQuery, type QuestionHit, search } from "@/server/services/search";

export const metadata: Metadata = {
  title: "Search",
  alternates: { canonical: "/search" }, // the same for every search, so ?q= addresses never compete
  robots: { index: false }, // search result pages shouldn't be indexed
};

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    // Results stream in after the loading door. The min height keeps the footer below
    // the fold meanwhile, so it doesn't jump down when results arrive (layout shift).
    <div className="mx-auto min-h-[100dvh] max-w-3xl px-4 pt-10 pb-4 sm:px-6 sm:pt-14">
      <Suspense fallback={<PageLoadingSpace />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchContent({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const query = normalizeQuery((await searchParams).q);

  if (!query) {
    return (
      <>
        <h1 className="mb-6 text-3xl font-semibold sm:text-4xl">Search</h1>
        <SearchBox />
        <Suggestions heading="Or start with one of these questions" />
      </>
    );
  }

  const { questions, resources, match } = await search(query);
  const total = questions.length + resources.length;

  return (
    <>
      <SearchBox key={query} defaultValue={query} />
      <p className="text-muted-foreground mt-6 text-sm" role="status">
        {match === "none"
          ? `No results for “${query}”`
          : match === "related"
            ? `No close match for “${query}”`
            : `${total} result${total === 1 ? "" : "s"} for “${query}”`}
      </p>

      {match === "none" && <EmptyState query={query} />}

      {match === "related" && (
        <div className="mt-8 space-y-12">
          <NotAnsweredYet query={query} />
          <section aria-labelledby="question-results" className="space-y-4">
            <h2 id="question-results" className="text-2xl font-semibold">
              Related answers
            </h2>
            <QuestionList questions={questions} />
          </section>
        </div>
      )}

      {match === "strong" && (
        <div className="mt-8 space-y-12">
          {questions.length > 0 && (
            <section aria-labelledby="question-results" className="space-y-4">
              <h2 id="question-results" className="text-2xl font-semibold">
                Questions
              </h2>
              <QuestionList questions={questions} />
            </section>
          )}

          {resources.length > 0 && (
            <section aria-labelledby="resource-results" className="space-y-4">
              <h2 id="resource-results" className="text-2xl font-semibold">
                Resources
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {resources.map((r) => (
                  <ResourceCard key={r.id} resource={r} />
                ))}
              </div>
            </section>
          )}
          <SuggestPrompt query={query} />
        </div>
      )}
    </>
  );
}

function QuestionList({ questions }: { questions: QuestionHit[] }) {
  return (
    <ul className="space-y-3">
      {questions.map((q) => (
        <li key={q.id}>
          <Link
            href={`/questions/${q.slug}`}
            className="group bg-card block rounded-2xl border p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            {q.categoryName && (
              <p className="text-highlight-foreground text-xs font-semibold tracking-wider uppercase">
                {q.categoryName}
              </p>
            )}
            <p className="font-heading mt-1 flex items-center justify-between gap-3 text-xl font-semibold">
              {q.title}
              <ArrowRight
                className="text-muted-foreground group-hover:text-primary size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </p>
            <p className="text-muted-foreground mt-2 line-clamp-2 text-sm leading-relaxed">
              {q.shortAnswer}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Shown when some answers share words with the search but none answers it, so the
 * visitor doesn't take loosely related pages as our answer to their question.
 */
function NotAnsweredYet({ query }: { query: string }) {
  return (
    <div className="bg-card rounded-2xl border border-dashed p-6 sm:p-8">
      <h1 className="text-2xl font-semibold">We haven’t answered that exact question yet</h1>
      <p className="text-muted-foreground mt-2 max-w-xl">
        {SITE.name} is a growing library of answered questions, not a chat that answers anything.
        Suggest your question and we’ll consider writing an answer. Meanwhile, the answers below
        cover nearby topics.
      </p>
      <Link
        href={contactHref("question", query)}
        className="bg-primary text-primary-foreground mt-5 inline-flex rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
      >
        Suggest this question
      </Link>
    </div>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="mt-8">
      <div className="bg-card rounded-2xl border border-dashed p-8 text-center">
        <span className="bg-highlight-soft text-highlight-foreground mx-auto grid size-12 place-items-center rounded-full">
          <SearchX className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">We don’t have an answer for that yet</h1>
        <p className="text-muted-foreground mx-auto mt-2 max-w-md">
          Nothing in our library matched “{query}”. Try fewer or different words, or browse the
          questions below. Our library is small and growing.
        </p>
        <Link
          href={contactHref("question", query)}
          className="bg-primary text-primary-foreground mt-5 inline-flex rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
        >
          Suggest this question
        </Link>
      </div>
      <Suggestions heading="Questions people often start with" />
    </div>
  );
}

async function Suggestions({ heading }: { heading: string }) {
  const questions = await listPublishedQuestions({ forSearch: true });
  if (questions.length === 0) return null;
  return (
    <section aria-labelledby="suggestions" className="mt-10">
      <h2 id="suggestions" className="mb-3 text-lg font-semibold">
        {heading}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {questions.map((q) => (
          <li key={q.id}>
            <Link
              href={`/questions/${q.slug}`}
              className="bg-card hover:border-primary/40 inline-block rounded-full border px-4 py-2 text-sm transition-colors"
            >
              {q.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
