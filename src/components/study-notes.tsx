import { ArrowUpRight } from "lucide-react";
import { ReviewStatus } from "@/components/review-status";
import type { Review } from "@/lib/review";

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
  review,
}: {
  heading: string;
  notes: StudyNote[];
  review: Review | null;
}) {
  return (
    <section aria-label={heading} className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-semibold">{heading}</h2>
        <ReviewStatus review={review} />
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
