import { ArrowUpRight, Landmark } from "lucide-react";
import { ReviewStatus } from "@/components/review-status";
import type { EvidenceCardData } from "@/server/services/evidence";

const KIND = {
  inscription: "Inscription",
  manuscript: "Manuscript",
  ancient_writing: "Ancient writing",
} as const;

/** Finds from history and archaeology, each with what it shows and what it doesn't. */
export function EvidenceCards({ items }: { items: EvidenceCardData[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="evidence" className="space-y-4">
      <div>
        <h2 id="evidence" className="inline-flex items-center gap-2 text-2xl font-semibold">
          <Landmark className="text-highlight size-5" aria-hidden />
          Evidence from history
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          What has been found, what it shows, and what it can&rsquo;t.
        </p>
      </div>
      <ul className="space-y-3">
        {items.map((e) => (
          <li key={e.slug} className="bg-card rounded-2xl border p-5 shadow-sm">
            <p className="text-muted-foreground text-sm">
              {[KIND[e.kind], e.date, e.found].filter(Boolean).join(" · ")}
            </p>
            <h3 className="font-heading mt-1 text-xl font-semibold">{e.name}</h3>
            <dl className="mt-3 space-y-3 leading-relaxed">
              <div>
                <dt className="text-sm font-semibold">What it shows</dt>
                <dd>{e.shows}</dd>
              </div>
              <div className="border-highlight border-l-2 pl-4">
                <dt className="text-sm font-semibold">What it doesn&rsquo;t show</dt>
                <dd className="text-muted-foreground">{e.doesNotShow}</dd>
              </div>
            </dl>
            <ul className="mt-4 space-y-1 text-sm">
              {e.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    rel="noopener"
                    className="text-highlight-foreground inline-flex items-start gap-1 font-medium hover:underline"
                  >
                    <span>
                      {s.name}: {s.title}
                    </span>
                    <ArrowUpRight className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
            {e.sources.some((s) => s.museum) && (
              <p className="text-muted-foreground mt-2 text-xs">
                We link to the museum or library only as the source for this historical piece.
              </p>
            )}
            <div className="mt-3">
              <ReviewStatus review={e.review} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
