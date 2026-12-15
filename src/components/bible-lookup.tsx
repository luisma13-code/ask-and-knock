"use client";

import { BookOpenText } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { BIBLE_BOOKS } from "@/content/bible-books";
import verseCounts from "@/content/verse-counts.json";
import { findBook, parseReference, referenceHref } from "@/lib/bible-reference";
import { startNavigation } from "@/lib/page-loading";
import { suggestReference } from "@/lib/suggest";
import { cn } from "@/lib/utils";
import { SuggestionList } from "./suggestion-list";
import { useCombobox } from "./use-combobox";

/**
 * "Go to a verse" box with step-by-step suggestions (same dropdown as the
 * question search): a book fills in "John ", a chapter fills in "John 3:",
 * and a verse opens it. Enter at any point goes to what's typed so far.
 * Without JavaScript, the form submits to /bible/lookup, which redirects.
 */
export function BibleLookup({
  defaultValue = "",
  compact = false,
}: {
  defaultValue?: string;
  /** A slimmer box, for use inside a card. */
  compact?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const matches = useMemo(
    () => suggestReference(value, BIBLE_BOOKS, findBook, verseCounts),
    [value],
  );

  const go = (text: string) => {
    const ref = parseReference(text);
    if (!ref) {
      setError(`We couldn’t find “${text}”. Try a reference like John 3:16 or Psalm 23.`);
      return;
    }
    setError(null);
    const href = referenceHref(ref);
    const [path, hash = ""] = href.split("#");
    // Same chapter, new verses: change only the hash so the highlight updates.
    if (path === pathname) window.location.hash = hash;
    else {
      startNavigation(href);
      router.push(href);
    }
  };

  const cb = useCombobox(matches, (s) => {
    setValue(s.value);
    if (s.kind === "verse") go(s.value);
    else inputRef.current?.focus();
  });

  return (
    <form
      action="/bible/lookup"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        go(value);
      }}
      className="relative z-30 w-full"
    >
      <div
        className={cn(
          "bg-card shadow-primary/5 ring-highlight/40 flex w-full items-center gap-2 rounded-full border shadow-lg transition-shadow focus-within:ring-4",
          compact ? "p-1 pl-4 shadow-sm" : "p-1.5 pl-5",
        )}
      >
        <BookOpenText
          className={cn("text-muted-foreground shrink-0", compact ? "size-4" : "size-5")}
          aria-hidden
        />
        <label htmlFor="ref" className="sr-only">
          Bible reference
        </label>
        <input
          ref={inputRef}
          id="ref"
          name="ref"
          value={value}
          placeholder="Go to a passage, e.g. John 3:16"
          aria-describedby={error ? "ref-error" : undefined}
          // Smaller placeholder on phones so it fits; typed text stays 16px so iPhones don't zoom in.
          className={cn(
            "placeholder:text-muted-foreground/80 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm sm:placeholder:text-base",
            compact ? "h-9 sm:placeholder:text-sm" : "h-11",
          )}
          {...cb.inputProps}
          onChange={(e) => {
            setValue(e.target.value);
            cb.onType();
          }}
        />
        <button
          type="submit"
          className={cn(
            "bg-primary text-primary-foreground shrink-0 rounded-full text-sm font-medium transition-opacity hover:opacity-90",
            compact ? "h-9 px-4" : "h-11 px-5",
          )}
        >
          Go
        </button>
      </div>
      <SuggestionList
        id={cb.listId}
        label="Bible books"
        items={matches}
        show={cb.showList}
        active={cb.active}
        optionId={cb.optionId}
        onPick={cb.pick}
        onHover={cb.setActive}
        getKey={(s) => s.value}
        render={(s) => (
          <span className="flex items-baseline justify-between gap-4">
            <span className="font-medium">{s.label}</span>
            {s.hint && <span className="text-muted-foreground text-xs">{s.hint}</span>}
          </span>
        )}
      />
      {error && (
        <p id="ref-error" role="alert" className="text-destructive mt-2 px-5 text-sm">
          {error}
        </p>
      )}
    </form>
  );
}
