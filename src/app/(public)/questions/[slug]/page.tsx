import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ROLE_LABELS } from "@/lib/question-page";
import { getPublishedQuestionBySlug } from "@/server/services/questions";

/**
 * Bare-bones question page from the walking skeleton. Milestone M3 adds the
 * full design, metadata, Open Graph tags and caching.
 */
export default function QuestionPage({ params }: PageProps<"/questions/[slug]">) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
      <QuestionContent params={params} />
    </Suspense>
  );
}

type Loaded = NonNullable<Awaited<ReturnType<typeof getPublishedQuestionBySlug>>>;
type LinkedResource = NonNullable<Loaded["resources"]["startHere"]>;

async function QuestionContent({ params }: Pick<PageProps<"/questions/[slug]">, "params">) {
  await connection();
  const { slug } = await params;
  const q = await getPublishedQuestionBySlug(slug);
  if (!q) notFound();

  const { startHere, goDeeper, objection, otherView } = q.resources;

  return (
    <article className="space-y-8">
      <p>
        <Link href="/" className="text-muted-foreground text-sm hover:underline">
          ← All questions
        </Link>
      </p>
      <header className="space-y-4">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{q.title}</h1>
        <p className="text-lg leading-relaxed">{q.shortAnswer}</p>
      </header>

      {startHere && <Section title={ROLE_LABELS.start_here} items={[startHere]} />}
      <Section title={ROLE_LABELS.go_deeper} items={goDeeper} />
      <Section title={ROLE_LABELS.objection} items={objection} />
      <Section title={ROLE_LABELS.other_view} items={otherView} />
    </article>
  );
}

function Section({ title, items }: { title: string; items: LinkedResource[] }) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id} className="rounded-md border p-4">
            <a
              href={r.url}
              className="font-medium underline-offset-4 hover:underline"
              rel="noopener"
            >
              {r.title}
            </a>
            <p className="text-muted-foreground text-sm">
              {r.type}
              {r.durationMinutes ? ` · ${r.durationMinutes} min` : ""} · {r.audience}
            </p>
            <p className="mt-2 text-sm">{r.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
