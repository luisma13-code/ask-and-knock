"use client";

import { BookOpenText } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BIBLE_BOOKS } from "@/content/bible-books";
import { parseReference, referenceHref } from "@/lib/bible-reference";

/**
 * "Go to a verse" box. With JavaScript it jumps straight to the chapter;
 * without it, the form submits to /bible/lookup, which redirects.
 * Book names are suggested with a native <datalist>: no extra code, works
 * with screen readers and on phones, but the browser decides how it looks.
 */
export function BibleLookup({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      action="/bible/lookup"
      role="search"
      onSubmit={(e) => {
        const value = new FormData(e.currentTarget).get("ref")?.toString() ?? "";
        const ref = parseReference(value);
        e.preventDefault();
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
      className="w-full"
    >
      <div className="bg-card ring-highlight/40 flex w-full items-center gap-2 rounded-full border p-1.5 pl-5 shadow-md transition-shadow focus-within:ring-4">
        <BookOpenText className="text-muted-foreground size-5 shrink-0" aria-hidden />
        <label htmlFor="ref" className="sr-only">
          Bible reference
        </label>
        <input
          id="ref"
          name="ref"
          defaultValue={defaultValue}
          autoComplete="off"
          list="bible-books"
          placeholder="Go to a passage, e.g. John 3:16"
          aria-describedby={error ? "ref-error" : undefined}
          className="placeholder:text-muted-foreground/80 h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
        />
        <button
          type="submit"
          className="bg-primary text-primary-foreground h-11 shrink-0 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
        >
          Go
        </button>
      </div>
      <datalist id="bible-books">
        {BIBLE_BOOKS.map((b) => (
          <option key={b.slug} value={b.name} />
        ))}
      </datalist>
      {error && (
        <p id="ref-error" role="alert" className="text-destructive mt-2 px-5 text-sm">
          {error}
        </p>
      )}
    </form>
  );
}
