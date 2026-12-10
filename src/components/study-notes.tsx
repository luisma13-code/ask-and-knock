import { ArrowUpRight } from "lucide-react";

export type StudyNote = {
  sourceName: string;
  sourceTitle: string;
  sourceUrl: string;
  text: string;
};

/** 2–3 short, cited notes about a passage or book. */
export function StudyNotes({
  heading,
  notes,
  reviewedBy,
}: {
  heading: string;
  notes: StudyNote[];
  reviewedBy: string | null;
}) {
  return (
    <section aria-label={heading} className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">{heading}</h2>
        {!reviewedBy && (
          <span className="text-muted-foreground rounded-full border border-dashed px-2 py-0.5 text-xs">
            Not yet reviewed
          </span>
        )}
      </div>
      <ul className="space-y-3">
        {notes.map((n) => (
          <li key={n.sourceUrl} className="bg-card rounded-2xl border p-5 shadow-sm">
            <p className="leading-relaxed">{n.text}</p>
            <p className="mt-3 text-sm">
              <a
                href={n.sourceUrl}
                rel="noopener"
                className="text-highlight-foreground inline-flex items-center gap-1 font-medium hover:underline"
              >
                {n.sourceName}: {n.sourceTitle}
                <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
