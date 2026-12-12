"use client";

import { ArrowUpRight, Languages } from "lucide-react";
import { useState } from "react";
import { compareUrl, LINKED_VERSIONS, readUrl, type Translation } from "@/lib/youversion";

type State = { status: "idle" | "loading" | "error" } | { status: "done"; items: Translation[] };

/**
 * The same verses in other translations. The text comes from YouVersion only
 * when a visitor asks for it. The links work with or without an API key.
 */
export function CompareTranslations({
  slug,
  passage,
  canLoad,
}: {
  slug: string;
  /** YouVersion passage id, e.g. "MAT.7.7-11". */
  passage: string;
  canLoad: boolean;
}) {
  const [state, setState] = useState<State>({ status: "idle" });

  async function load() {
    setState({ status: "loading" });
    try {
      const res = await fetch(`/api/translations/${slug}`);
      if (!res.ok) throw new Error(String(res.status));
      const { translations } = (await res.json()) as { translations: Translation[] };
      setState({ status: "done", items: translations });
    } catch {
      setState({ status: "error" });
    }
  }

  return (
    <section aria-labelledby="translations" className="mt-12">
      <h2 id="translations" className="flex items-center gap-2 text-xl font-semibold">
        <Languages className="text-highlight-foreground size-5" aria-hidden />
        Compare translations
      </h2>
      <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
        Translators weigh the same Hebrew, Aramaic and Greek words differently. Reading a verse in
        more than one translation can help you see what it means.
      </p>

      {canLoad && state.status !== "done" && (
        <button
          type="button"
          onClick={load}
          disabled={state.status === "loading"}
          className="bg-primary text-primary-foreground mt-4 h-11 cursor-pointer rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-70"
        >
          {state.status === "loading" ? "Loading translations…" : "Show other translations"}
        </button>
      )}

      <div aria-live="polite">
        {state.status === "error" && (
          <p className="mt-3 text-sm">
            The translations couldn’t be loaded right now. You can still read them on YouVersion
            below.
          </p>
        )}
        {state.status === "done" && (
          <ul className="mt-4 space-y-3">
            {state.items.map((t) => (
              <li key={t.id} className="bg-card rounded-2xl border p-5">
                <h3 className="text-sm font-semibold">
                  {t.name} <span className="text-muted-foreground font-normal">({t.label})</span>
                </h3>
                {t.passages.map((p) => (
                  <p key={p.verses} className="mt-2 text-lg leading-relaxed whitespace-pre-line">
                    <sup className="text-highlight-foreground mr-1.5 text-xs font-semibold">
                      {p.verses}
                    </sup>
                    {p.text}
                  </p>
                ))}
                <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
                  {t.attribution}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-muted-foreground mt-5 text-sm">Read this passage on YouVersion:</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {LINKED_VERSIONS.map((v) => (
          <li key={v.id}>
            <ExternalPill href={readUrl(v.id, passage)}>{v.label}</ExternalPill>
          </li>
        ))}
        <li>
          <ExternalPill href={compareUrl(passage)}>All translations</ExternalPill>
        </li>
      </ul>
    </section>
  );
}

function ExternalPill({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-card hover:border-primary/40 inline-flex items-center gap-1 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
    >
      {children}
      <ArrowUpRight className="text-muted-foreground size-3.5" aria-hidden />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
