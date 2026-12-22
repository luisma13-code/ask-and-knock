import { cn } from "@/lib/utils";

/** A passage's verses, one per line, with the quoted ones highlighted. */
export function PassageVerses({
  verses,
  focusVerses,
  verseId,
}: {
  verses: { number: number; text: string }[];
  focusVerses: number[];
  /** Gives each verse an id to link to. Leave it out where a page shows several passages. */
  verseId?: (number: number) => string;
}) {
  return (
    <div className="space-y-1 text-lg leading-relaxed">
      {verses.map((v) => {
        const focus = focusVerses.includes(v.number);
        return (
          <p
            key={v.number}
            id={verseId?.(v.number)}
            className={cn(
              "rounded-lg px-2 py-1",
              focus && "bg-highlight-soft ring-highlight/50 ring-1",
            )}
          >
            <sup className="text-highlight-foreground mr-1.5 text-xs font-semibold">{v.number}</sup>
            {focus ? <strong className="font-medium">{v.text}</strong> : v.text}
          </p>
        );
      })}
    </div>
  );
}
