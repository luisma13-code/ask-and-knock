"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { contactHref } from "@/lib/contact";
import { startNavigation } from "@/lib/page-loading";
import { type Suggestion, suggestQuestions } from "@/lib/suggest";
import { SuggestionList } from "./suggestion-list";
import { useCombobox } from "./use-combobox";

/**
 * Search over the library of answered questions, with suggestions. The wording
 * says "search our answered questions", not "ask anything": it finds answers we
 * have written; it doesn't write new ones. Picking a suggestion opens that question;
 * pressing Search (or Enter with nothing highlighted) runs a full search.
 */
export function QuestionSearch({
  questions,
  defaultValue = "",
}: {
  questions: Suggestion[];
  defaultValue?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const matches = useMemo(() => suggestQuestions(value, questions), [value, questions]);
  const open = (href: string) => {
    startNavigation(href);
    router.push(href);
  };
  const cb = useCombobox(matches, (s) => open(`/questions/${s.slug}`));

  return (
    <form
      action="/search" // still works before JavaScript loads
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        open(`/search?${new URLSearchParams({ q: value })}`);
      }}
      className="relative z-30 w-full"
    >
      {/* The suggestion list opens right under the pill, over the helper line. */}
      <div className="relative">
        <div className="bg-card shadow-primary/5 ring-highlight/40 flex w-full items-center gap-2 rounded-full border p-1.5 pl-4 shadow-lg transition-shadow focus-within:ring-4 sm:pl-5">
          <Search className="text-muted-foreground size-5 shrink-0" aria-hidden />
          <label htmlFor="q" className="sr-only">
            Search our answered questions
          </label>
          <input
            id="q"
            name="q"
            type="search"
            value={value}
            placeholder="Search answered questions"
            aria-describedby="q-help"
            // Smaller placeholder on phones so it fits; typed text stays 16px so iPhones don't zoom in.
            className="placeholder:text-muted-foreground/80 h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm max-[380px]:placeholder:text-xs sm:placeholder:text-base"
            {...cb.inputProps}
            onChange={(e) => {
              setValue(e.target.value);
              cb.onType();
            }}
          />
          <button
            type="submit"
            className="bg-primary text-primary-foreground h-11 shrink-0 rounded-full px-3.5 text-sm font-medium transition-opacity hover:opacity-90 sm:px-5"
          >
            Search
          </button>
        </div>
        <SuggestionList
          id={cb.listId}
          label="Suggested questions"
          items={matches}
          show={cb.showList}
          active={cb.active}
          optionId={cb.optionId}
          onPick={cb.pick}
          onHover={cb.setActive}
          getKey={(s) => s.slug}
          render={(s) => (
            <>
              <span className="font-medium">{s.title}</span>
              {s.categoryName && (
                <span className="text-muted-foreground text-xs">{s.categoryName}</span>
              )}
            </>
          )}
        />
      </div>
      <p id="q-help" className="text-muted-foreground mt-2 px-5 text-xs">
        Finds answers already in our library. Don’t see yours?{" "}
        <Link
          href={contactHref("question", value.trim() || undefined)}
          className="text-primary font-medium underline underline-offset-4"
        >
          Suggest it
        </Link>
      </p>
    </form>
  );
}
