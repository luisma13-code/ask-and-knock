import { ArrowUpRight, Clock } from "lucide-react";
import { RESOURCE_TYPE_META } from "@/components/icons";
import { cn } from "@/lib/utils";

export type ResourceCardData = {
  id: string;
  title: string;
  url: string;
  type: keyof typeof RESOURCE_TYPE_META;
  summary: string;
  audience: "beginner" | "intermediate" | "advanced";
  durationMinutes: number | null;
  creatorName: string | null;
  organizationName: string | null;
};

const AUDIENCE_LABEL = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "In depth",
} as const;

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** A linked resource. `featured` is the larger "Start here" treatment. */
export function ResourceCard({
  resource: r,
  featured = false,
}: {
  resource: ResourceCardData;
  featured?: boolean;
}) {
  const meta = RESOURCE_TYPE_META[r.type];
  const Icon = meta.icon;

  return (
    <article
      className={cn(
        "group bg-card relative flex flex-col rounded-2xl border transition-all hover:-translate-y-0.5 hover:shadow-md",
        featured ? "ring-highlight/50 p-6 shadow-md ring-1 sm:p-8" : "p-5 shadow-sm",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        <span className="bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-full px-2.5 py-1">
          <Icon className="size-3.5" aria-hidden />
          {meta.label}
        </span>
        {r.durationMinutes ? (
          <span className="text-muted-foreground inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden />
            {r.durationMinutes} {meta.unit}
          </span>
        ) : null}
        <span className="bg-secondary text-secondary-foreground rounded-full px-2.5 py-1">
          {AUDIENCE_LABEL[r.audience]}
        </span>
      </div>

      <h3 className={cn("mt-3 font-semibold", featured ? "text-2xl" : "text-lg")}>
        {/* The stretched link makes the whole card clickable. */}
        <a href={r.url} rel="noopener" className="after:absolute after:inset-0 after:rounded-2xl">
          {r.title}
        </a>
      </h3>
      {(r.creatorName || r.organizationName) && (
        <p className="text-highlight-foreground mt-1 text-sm font-medium">
          {[...new Set([r.creatorName, r.organizationName].filter(Boolean))].join(" · ")}
        </p>
      )}
      <p
        className={cn(
          "text-muted-foreground mt-2 leading-relaxed",
          featured ? "text-base" : "text-sm",
        )}
      >
        {r.summary}
      </p>

      <p
        className={cn(
          "mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium",
          featured ? "text-primary" : "text-muted-foreground group-hover:text-primary",
        )}
      >
        Open on {hostname(r.url)}
        <ArrowUpRight
          className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden
        />
      </p>
    </article>
  );
}
