import { ArrowUpRight, Languages } from "lucide-react";
import type { LanguageNote } from "@/content/schema";

const LANGUAGE = {
  hebrew: { label: "Hebrew", code: "he" },
  aramaic: { label: "Aramaic", code: "arc" },
  greek: { label: "Greek", code: "grc" },
} as const;

/** Hebrew, Aramaic and Greek words whose meaning is easy to miss in English. */
export function LanguageNotes({ notes }: { notes: LanguageNote[] }) {
  if (notes.length === 0) return null;
  return (
    <section aria-labelledby="original-language" className="space-y-4">
      <h2 id="original-language" className="inline-flex items-center gap-2 text-2xl font-semibold">
        <Languages className="text-highlight size-5" aria-hidden />
        In the original language
      </h2>
      <ul className="space-y-3">
        {notes.map((n) => (
          <li key={n.transliteration} className="bg-card rounded-2xl border p-5 shadow-sm">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {/* bdi keeps right-to-left Hebrew from reordering the text around it;
                  lang tells screen readers which language it is. */}
              <bdi lang={LANGUAGE[n.language].code} className="text-2xl">
                {n.word}
              </bdi>
              <span className="font-medium italic">{n.transliteration}</span>
              <span className="text-muted-foreground text-sm">
                {LANGUAGE[n.language].label} · {n.reference}
              </span>
            </p>
            <p className="mt-2 leading-relaxed">{n.text}</p>
            <a
              href={n.source.url}
              rel="noopener"
              className="text-highlight-foreground mt-3 inline-flex items-start gap-1 text-sm font-medium hover:underline"
            >
              <span>
                {n.source.name}: {n.source.title}
              </span>
              <ArrowUpRight className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
