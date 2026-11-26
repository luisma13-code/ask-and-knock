import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listPublishedQuestions } from "@/server/services/questions";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Hard questions about Christianity, honest starting points
        </h1>
        <p className="text-muted-foreground">
          A short answer, then a few trusted resources from named ministries, chosen and checked by
          a person.
        </p>
        {/* Search arrives in milestone M5; the form already works as a plain GET. */}
        <form action="/search" role="search" className="flex gap-2">
          <label htmlFor="q" className="sr-only">
            Search questions
          </label>
          <input
            id="q"
            name="q"
            type="search"
            placeholder="Type a question, e.g. Is the Bible reliable?"
            className="bg-background h-10 flex-1 rounded-md border px-3"
          />
        </form>
      </section>

      <section aria-labelledby="questions-heading" className="space-y-3">
        <h2 id="questions-heading" className="text-xl font-semibold">
          Questions
        </h2>
        <Suspense fallback={<p className="text-muted-foreground">Loading questions…</p>}>
          <QuestionList />
        </Suspense>
      </section>
    </div>
  );
}

/**
 * Reads from the database on each request for now. Milestone M3 switches this
 * to cached rendering that the admin screen revalidates on publish.
 */
async function QuestionList() {
  await connection();

  let questions;
  try {
    questions = await listPublishedQuestions();
  } catch (err) {
    console.error("Could not load questions", err);
    return (
      <p role="status" className="rounded-md border border-dashed p-4 text-sm">
        Could not reach the database. Is local Supabase running? See the README, “Run it locally”.
      </p>
    );
  }

  if (questions.length === 0) {
    return <p className="text-muted-foreground">No published questions yet.</p>;
  }

  return (
    <ul className="divide-y rounded-md border">
      {questions.map((q) => (
        <li key={q.id}>
          <Link
            href={`/questions/${q.slug}`}
            className="hover:bg-muted focus-visible:bg-muted flex flex-col gap-0.5 px-4 py-3"
          >
            <span className="font-medium">{q.title}</span>
            {q.categoryName && (
              <span className="text-muted-foreground text-sm">{q.categoryName}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
