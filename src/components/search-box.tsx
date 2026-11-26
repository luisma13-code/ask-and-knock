import { Search } from "lucide-react";

/** Big pill search box. Submits to /search as a plain GET (results page arrives in M5). */
export function SearchBox({ defaultValue }: { defaultValue?: string }) {
  return (
    <form
      action="/search"
      role="search"
      className="bg-card shadow-primary/5 ring-highlight/40 flex w-full items-center gap-2 rounded-full border p-1.5 pl-5 shadow-lg transition-shadow focus-within:ring-4"
    >
      <Search className="text-muted-foreground size-5 shrink-0" aria-hidden />
      <label htmlFor="q" className="sr-only">
        Search questions
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        autoComplete="off"
        placeholder="Ask a question, e.g. Is the Bible reliable?"
        className="placeholder:text-muted-foreground/80 h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
      />
      <button
        type="submit"
        className="bg-primary text-primary-foreground h-11 shrink-0 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
      >
        Search
      </button>
    </form>
  );
}
