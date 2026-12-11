"use client";

import { BookOpenText } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { BIBLE_BOOKS } from "@/content/bible-books";
import { parseReference, referenceHref } from "@/lib/bible-reference";
import { suggestBooks } from "@/lib/suggest";
import { SuggestionList } from "./suggestion-list";
import { useCombobox } from "./use-combobox";

/**
 * "Go to a verse" box. While you type a book name it suggests books (same
 * dropdown as the question search); picking one fills in "John " so you can
 * type the chapter. With JavaScript it jumps straight to the chapter;
 * without it, the form submits to /bible/lookup, which redirects.
 */
export function BibleLookup({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const matches = useMemo(() => suggestBooks(value, BIBLE_BOOKS), [value]);
  const cb = useCombobox(matches, (b) => {
    setValue(`${b.name} `);
    inputRef.current?.focus();
  });

  return (
    <form
      action="/bible/lookup"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const ref = parseReference(value);
        if (!ref) {
          setError(`We couldn’t find “${value}”. Try a reference like John 3:16 or Psalm 23.`);
          return;
        }
        setError(null);
        const href = referenceHref(ref);
        const [path, hash = ""] = href.split("#");
        // Same chapter, new verses: change only the hash so the highlight updates.
        if (path === pathname) window.location.hash = hash;
        else router.push(href);
      }}
      className="relative z-30 w-full"
    >
      <div className="bg-card shadow-primary/5 ring-highlight/40 flex w-full items-center gap-2 rounded-full border p-1.5 pl-5 shadow-lg transition-shadow focus-within:ring-4">
        <BookOpenText className="text-muted-foreground size-5 shrink-0" aria-hidden />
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
          className="placeholder:text-muted-foreground/80 h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
          {...cb.inputProps}
          onChange={(e) => {
            setValue(e.target.value);
            cb.onType();
          }}
        />
        <button
          type="submit"
          className="bg-primary text-primary-foreground h-11 shrink-0 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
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
        getKey={(b) => b.slug}
        render={(b) => <span className="font-medium">{b.name}</span>}
      />
      {error && (
        <p id="ref-error" role="alert" className="text-destructive mt-2 px-5 text-sm">
          {error}
        </p>
      )}
    </form>
  );
}
