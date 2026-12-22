import type { QuestionFile } from "@/content/schema";
import { compareAnswers, type ComparedPart } from "@/lib/compare-answers";

/** The live answer next to the draft, with the changed words marked. */
export function LiveComparison({ live, draft }: { live: QuestionFile; draft: QuestionFile }) {
  const { wording, lists } = compareAnswers(live, draft);
  const same = ![...wording.before, ...wording.after].some((p) => p.changed);
  return (
    <section
      aria-labelledby="what-changes"
      className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 print:hidden"
    >
      <h2 id="what-changes" className="text-2xl font-semibold">
        What changes
      </h2>
      {same ? (
        <p className="text-muted-foreground mt-3">The wording of the answer stays the same.</p>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Version title="Live now" parts={wording.before} mark="removed" />
          <Version title="Your draft" parts={wording.after} mark="added" />
        </div>
      )}
      {lists.length > 0 && (
        <dl className="mt-6 space-y-4">
          {lists.map((l) => (
            <div key={l.label}>
              <dt className="font-medium">{l.label}</dt>
              {l.added.map((x) => (
                <dd key={`added-${x}`} className="mt-1">
                  Added: {x}
                </dd>
              ))}
              {l.removed.map((x) => (
                <dd key={`removed-${x}`} className="text-muted-foreground mt-1">
                  Removed: {x}
                </dd>
              ))}
              {l.changed.map((x) => (
                <dd key={`changed-${x}`} className="mt-1">
                  Changed: {x}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function Version({
  title,
  parts,
  mark,
}: {
  title: string;
  parts: ComparedPart[];
  mark: "added" | "removed";
}) {
  return (
    <div className="bg-card rounded-2xl border p-5">
      <h3 className="font-medium">{title}</h3>
      <p className="mt-3 leading-relaxed">
        {parts.map((p, i) => {
          const text = `${p.text} `;
          if (!p.changed) return <span key={i}>{text}</span>;
          return mark === "added" ? (
            <ins key={i} className="bg-highlight-soft font-medium no-underline">
              {text}
            </ins>
          ) : (
            <del key={i} className="text-muted-foreground">
              {text}
            </del>
          );
        })}
      </p>
    </div>
  );
}
