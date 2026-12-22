import { Fragment } from "react";
import { AnswerText, type PassageHref } from "@/components/answer-text";
import type { QuestionFile } from "@/content/schema";
import { compareAnswers, type ListedItem, type StyledRun } from "@/lib/compare-answers";
import { cn } from "@/lib/utils";

/** The live answer next to the draft, with the changed words marked. */
export function LiveComparison({
  live,
  draft,
  passageHref,
}: {
  live: QuestionFile;
  draft: QuestionFile;
  /** Where the draft's passage links go. The live answer's always go to the live pages. */
  passageHref?: PassageHref;
}) {
  const { wording, lists } = compareAnswers(live, draft);
  const same = ![...wording.before, ...wording.after].some((r) => r.changed);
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
          <Version title="Live now" runs={wording.before} mark="removed" />
          <Version title="Your draft" runs={wording.after} mark="added" passageHref={passageHref} />
        </div>
      )}
      {lists.length > 0 && (
        <dl className="mt-8 space-y-6">
          {lists.map((l) => (
            <div key={l.label}>
              <dt className="font-medium">{l.label}</dt>
              {l.added.map((x) => (
                <Change key={`added-${x.label}`} what="Added" item={x} passageHref={passageHref} />
              ))}
              {l.removed.map((x) => (
                <Change key={`removed-${x.label}`} what="Removed" item={x} />
              ))}
              {l.changed.map((x) => (
                <Change
                  key={`changed-${x.label}`}
                  what="Changed"
                  item={x}
                  passageHref={passageHref}
                />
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
  runs,
  mark,
  passageHref,
}: {
  title: string;
  runs: StyledRun[];
  mark: "added" | "removed";
  passageHref?: PassageHref;
}) {
  return (
    <div className="bg-card rounded-2xl border p-5">
      <h3 className="font-medium">{title}</h3>
      <p className="mt-3 leading-relaxed">
        {runs.map((r, i) => {
          const text = <AnswerText parts={r.parts} passageHref={passageHref} />;
          return (
            <Fragment key={i}>
              {!r.changed ? (
                text
              ) : mark === "added" ? (
                <ins className="bg-highlight/25 rounded-sm box-decoration-clone px-0.5 no-underline">
                  {text}
                </ins>
              ) : (
                <del className="text-muted-foreground">{text}</del>
              )}{" "}
            </Fragment>
          );
        })}
      </p>
    </div>
  );
}

/** One added, removed or edited thing. Links, bold and verses look as they do on the page. */
function Change({
  what,
  item: { label, show },
  passageHref,
}: {
  what: "Added" | "Removed" | "Changed";
  item: ListedItem;
  passageHref?: PassageHref;
}) {
  const muted = what === "Removed" && "text-muted-foreground";
  if (show?.kind === "verse") {
    return (
      <dd className={cn("mt-3", muted)}>
        <p>
          {what}: <span className="font-medium">{label}</span>
        </p>
        <blockquote
          className={cn(
            "font-heading mt-2 border-l-4 pl-4 text-lg leading-relaxed",
            what !== "Removed" && "border-highlight",
          )}
        >
          {show.text}
        </blockquote>
      </dd>
    );
  }
  return (
    <dd className={cn("mt-1 wrap-anywhere", muted)}>
      {what}:{" "}
      {show ? (
        <>
          <AnswerText parts={[show]} passageHref={passageHref} />
          {show.kind === "link" && (
            <span className="text-muted-foreground text-sm"> to {show.href}</span>
          )}
        </>
      ) : (
        label
      )}
    </dd>
  );
}
