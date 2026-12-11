"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { type Suggestion, suggestQuestions } from "@/lib/suggest";
import { cn } from "@/lib/utils";

/**
 * Search input with a suggestion list, following the WAI-ARIA combobox
 * pattern: arrow keys move through suggestions, Enter opens the highlighted
 * question (or runs a normal search when none is highlighted), Escape closes.
 */
export function QuestionSearch({
  questions,
  defaultValue = "",
}: {
  questions: Suggestion[];
  defaultValue?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const matches = useMemo(() => suggestQuestions(value, questions), [value, questions]);
  const showList = open && matches.length > 0;
  const optionId = (i: number) => `${listId}-${i}`;

  const go = (s: Suggestion) => {
    setOpen(false);
    router.push(`/questions/${s.slug}`);
  };

  return (
    <form action="/search" role="search" className="relative z-30 w-full">
      <div className="bg-card shadow-primary/5 ring-highlight/40 flex w-full items-center gap-2 rounded-full border p-1.5 pl-5 shadow-lg transition-shadow focus-within:ring-4">
        <Search className="text-muted-foreground size-5 shrink-0" aria-hidden />
        <label htmlFor="q" className="sr-only">
          Search questions
        </label>
        <input
          id="q"
          name="q"
          type="search"
          value={value}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
          placeholder="Ask a question, e.g. Is the Bible reliable?"
          className="placeholder:text-muted-foreground/80 h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          // Delay so a click on a suggestion lands before the list closes.
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && matches.length > 0) {
              e.preventDefault();
              setOpen(true);
              setActive((a) => (a + 1) % matches.length);
            } else if (e.key === "ArrowUp" && matches.length > 0) {
              e.preventDefault();
              setActive((a) => (a <= 0 ? matches.length - 1 : a - 1));
            } else if (e.key === "Escape") {
              setOpen(false);
              setActive(-1);
            } else if (e.key === "Enter" && showList && active >= 0) {
              e.preventDefault();
              go(matches[active]);
            }
          }}
        />
        <button
          type="submit"
          className="bg-primary text-primary-foreground h-11 shrink-0 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
        >
          Search
        </button>
      </div>

      <ul
        id={listId}
        role="listbox"
        aria-label="Suggested questions"
        hidden={!showList}
        className="bg-card absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border py-1 text-left shadow-lg"
      >
        {matches.map((s, i) => (
          <li
            key={s.slug}
            id={optionId(i)}
            role="option"
            aria-selected={i === active}
            className={cn(
              "flex cursor-pointer flex-col px-5 py-2.5",
              i === active ? "bg-highlight-soft" : "hover:bg-muted",
            )}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => go(s)}
            onMouseEnter={() => setActive(i)}
          >
            <span className="font-medium">{s.title}</span>
            {s.categoryName && (
              <span className="text-muted-foreground text-xs">{s.categoryName}</span>
            )}
          </li>
        ))}
      </ul>
    </form>
  );
}
