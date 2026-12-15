"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { contactHref } from "@/lib/contact";
import { startNavigation } from "@/lib/page-loading";
import { type Suggestion, suggestQuestions } from "@/lib/suggest";
import { cn } from "@/lib/utils";
import { SuggestionList } from "./suggestion-list";
import { useCombobox } from "./use-combobox";

/** Fire this on window to open and focus the header search from anywhere on the page. */
export const OPEN_SEARCH_EVENT = "open-site-search";

/**
 * The search in the header, on every page except /search (which has its own,
 * larger box). On wide screens it is a field; on phones and tablets it is an
 * icon that opens the field in a bar under the header. It searches the library
 * of answered questions, with the same suggestions and wording as the big box:
 * it finds answers we have written, it doesn't write new ones. Without
 * JavaScript, the icon is a link to /search.
 */
export function NavSearch({ questions }: { questions: Suggestion[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [expanded, setExpanded] = useState(false); // phones and tablets only
  const [focused, setFocused] = useState(false);
  const matches = useMemo(() => suggestQuestions(value, questions), [value, questions]);

  const close = () => {
    setExpanded(false);
    setFocused(false);
    inputRef.current?.blur();
  };
  const go = (href: string) => {
    close();
    startNavigation(href);
    router.push(href);
  };
  const cb = useCombobox(matches, (s) => go(`/questions/${s.slug}`));

  const openSearch = () => {
    setExpanded(true);
    // Focus after the bar is shown; a hidden input can't take focus.
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  // Close the bar and clear the field when the page changes (set during render, React's
  // pattern for resetting state when a value changes).
  const [shownPath, setShownPath] = useState(pathname);
  if (pathname !== shownPath) {
    setShownPath(pathname);
    setExpanded(false);
    setValue("");
  }

  // "/" focuses search, as on many sites; other parts of the page can ask to open it too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t?.closest("input, textarea, select, [contenteditable=true]");
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, openSearch);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, openSearch);
    };
  }, []);

  if (pathname === "/search") return null;

  return (
    <>
      <Link
        href="/search"
        aria-label="Search our answered questions"
        aria-expanded={expanded}
        aria-controls="nav-search"
        data-no-loading
        onClick={(e) => {
          e.preventDefault();
          if (expanded) close();
          else openSearch();
        }}
        className="text-muted-foreground hover:bg-secondary hover:text-foreground grid size-10 shrink-0 place-items-center rounded-full transition-colors lg:hidden"
      >
        {expanded ? (
          <X className="size-5" aria-hidden />
        ) : (
          <Search className="size-5" aria-hidden />
        )}
      </Link>

      <form
        id="nav-search"
        action="/search" // still works before JavaScript loads
        role="search"
        aria-label="Site"
        onSubmit={(e) => {
          e.preventDefault();
          go(`/search?${new URLSearchParams({ q: value.trim() })}`);
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && !cb.showList) close();
        }}
        className={cn(
          // Phones and tablets: a bar under the header, shown when the icon is tapped.
          "bg-background absolute inset-x-0 top-full border-b px-4 py-3 shadow-md sm:px-6",
          expanded ? "block" : "hidden",
          // Wide screens: a field in the header, always shown.
          "lg:relative lg:inset-auto lg:ml-2 lg:block lg:w-64 lg:border-0 lg:p-0 lg:shadow-none xl:w-72",
        )}
      >
        <div className="relative">
          <div className="bg-card ring-highlight/40 flex items-center gap-2 rounded-full border py-1 pr-1 pl-4 transition-shadow focus-within:ring-4">
            <Search className="text-muted-foreground size-4 shrink-0" aria-hidden />
            <label htmlFor="nav-q" className="sr-only">
              Search our answered questions
            </label>
            <input
              ref={inputRef}
              id="nav-q"
              name="q"
              type="search"
              value={value}
              placeholder="Search answered questions"
              aria-describedby="nav-q-help"
              // 16px text so iPhones don't zoom in; the placeholder can be smaller.
              className="placeholder:text-muted-foreground/80 h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm lg:text-sm"
              {...cb.inputProps}
              onChange={(e) => {
                setValue(e.target.value);
                cb.onType();
              }}
            />
            <button
              type="submit"
              className="bg-primary text-primary-foreground h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-opacity hover:opacity-90 lg:sr-only"
            >
              Search
            </button>
          </div>

          {/* Suggestions plus a reminder of what this box does, while it has focus. */}
          <div
            className={cn(
              "bg-card absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border text-left shadow-lg",
              "lg:right-0 lg:left-auto lg:w-[26rem]",
              !focused && "hidden",
            )}
            // Keep focus in the field so the panel doesn't close before a click lands.
            onMouseDown={(e) => {
              if (!(e.target as HTMLElement).closest("a")) e.preventDefault();
            }}
          >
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
              className="static mt-0 rounded-none border-0 shadow-none"
              render={(s) => (
                <>
                  <span className="font-medium">{s.title}</span>
                  {s.categoryName && (
                    <span className="text-muted-foreground text-xs">{s.categoryName}</span>
                  )}
                </>
              )}
            />
            <p
              id="nav-q-help"
              className={cn("text-muted-foreground px-5 py-3 text-xs", cb.showList && "border-t")}
            >
              Finds answers already in our library. Don’t see yours?{" "}
              <Link
                href={contactHref("question", value.trim() || undefined)}
                onClick={close}
                className="text-primary font-medium underline underline-offset-4"
              >
                Suggest it
              </Link>
            </p>
          </div>
        </div>
      </form>
    </>
  );
}

/**
 * A link that opens the header search instead of leaving the page. Without
 * JavaScript it goes to /search.
 */
export function OpenSearchLink({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href="/search"
      className={className}
      data-no-loading
      onClick={(e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
      }}
    >
      {children}
    </Link>
  );
}
