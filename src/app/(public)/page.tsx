import { ArrowRight, Library, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { CategoryIcon } from "@/components/icons";
import { SearchBox } from "@/components/search-box";
import { groupByCategory } from "@/lib/group-by-category";
import { listPublishedQuestions, type QuestionSummary } from "@/server/services/questions";

const PROMISES = [
  {
    icon: ShieldCheck,
    title: "Reviewed by people",
    text: "Every resource is read and approved by a person before it appears.",
  },
  {
    icon: Users,
    title: "Credited to its creator",
    text: "Each item names the author and ministry behind it.",
  },
  {
    icon: Library,
    title: "Links to the original",
    text: "We write a short summary and send you to the source.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden">
        {/* Soft decorative glow behind the hero */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_50%_-10%,var(--highlight-soft),transparent_70%),radial-gradient(40rem_25rem_at_90%_10%,color-mix(in_oklch,var(--primary)_10%,transparent),transparent_70%)]"
        />
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-16 pb-14 text-center sm:px-6 sm:pt-24">
          <p className="bg-card/70 text-highlight-foreground mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium shadow-sm">
            <span className="bg-highlight size-1.5 rounded-full" aria-hidden />
            Free · Human-reviewed · Linked to the source
          </p>
          <h1 className="text-4xl leading-[1.1] font-semibold sm:text-6xl">
            Honest starting points for{" "}
            <span className="text-primary relative whitespace-nowrap">
              hard questions
              <span
                aria-hidden
                className="bg-highlight/40 absolute inset-x-0 bottom-1 -z-10 h-3 rounded-full"
              />
            </span>{" "}
            about faith
          </h1>
          <p className="text-muted-foreground mt-5 max-w-xl text-lg leading-relaxed">
            Read a short answer, then explore a few trusted articles, videos and books from the
            ministries that made them.
          </p>
          <div className="mt-8 w-full max-w-xl">
            <SearchBox />
          </div>
          <Suspense fallback={<div className="mt-5 h-8" />}>
            <PopularQuestions />
          </Suspense>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <ul className="grid gap-4 sm:grid-cols-3">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="bg-card flex gap-4 rounded-2xl border p-5">
              <span className="bg-highlight-soft text-highlight-foreground grid size-10 shrink-0 place-items-center rounded-xl">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-muted-foreground mt-1 text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="questions"
        aria-labelledby="questions-heading"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20 sm:px-6"
      >
        <div className="mb-8 max-w-2xl">
          <h2 id="questions-heading" className="text-3xl font-semibold sm:text-4xl">
            Explore by topic
          </h2>
          <p className="text-muted-foreground mt-2">
            Start with the question that is on your mind.
          </p>
        </div>
        <Suspense fallback={<TopicGridSkeleton />}>
          <TopicGrid />
        </Suspense>
      </section>
    </>
  );
}

/**
 * Database reads happen per request for now. Milestone M3 switches to cached
 * rendering that the admin screen revalidates on publish.
 */
// React's cache() makes both sections below share one query per request.
const loadQuestions = cache(async (): Promise<QuestionSummary[] | null> => {
  await connection();
  try {
    return await listPublishedQuestions();
  } catch (err) {
    console.error("Could not load questions", err);
    return null;
  }
});

async function PopularQuestions() {
  const questions = await loadQuestions();
  if (!questions?.length) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
      <span className="text-muted-foreground">Popular:</span>
      {questions.slice(0, 3).map((q) => (
        <Link
          key={q.id}
          href={`/questions/${q.slug}`}
          className="bg-card/70 hover:border-primary/40 hover:bg-card rounded-full border px-3 py-1 transition-colors"
        >
          {q.title}
        </Link>
      ))}
    </div>
  );
}

async function TopicGrid() {
  const questions = await loadQuestions();

  if (questions === null) {
    return (
      <p role="status" className="rounded-2xl border border-dashed p-6 text-sm">
        Could not reach the database. Is local Supabase running? See the README, “Run it locally”.
      </p>
    );
  }
  if (questions.length === 0) {
    return <p className="text-muted-foreground">No published questions yet.</p>;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {groupByCategory(questions).map((group) => {
        return (
          <section
            key={group.slug}
            aria-labelledby={`cat-${group.slug}`}
            className="group/card bg-card flex flex-col rounded-2xl border p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="bg-primary/10 text-primary grid size-11 place-items-center rounded-xl">
                <CategoryIcon slug={group.slug} className="size-5" />
              </span>
              <h3 id={`cat-${group.slug}`} className="text-xl font-semibold">
                {group.name}
              </h3>
            </div>
            <ul className="-mx-2 space-y-0.5">
              {group.items.map((q) => (
                <li key={q.id}>
                  <Link
                    href={`/questions/${q.slug}`}
                    className="group/link hover:bg-secondary flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors"
                  >
                    <span>{q.title}</span>
                    <ArrowRight
                      className="text-muted-foreground group-hover/link:text-primary size-4 shrink-0 transition-transform group-hover/link:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function TopicGridSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="bg-card h-44 animate-pulse rounded-2xl border" />
      ))}
    </div>
  );
}
