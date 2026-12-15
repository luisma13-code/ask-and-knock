"use client";

import { cn } from "@/lib/utils";

/** The dropdown under a search pill. Pair with useCombobox. */
export function SuggestionList<T>({
  id,
  label,
  items,
  show,
  active,
  optionId,
  onPick,
  onHover,
  getKey,
  render,
  className,
}: {
  id: string;
  label: string;
  items: T[];
  show: boolean;
  active: number;
  optionId: (i: number) => string;
  onPick: (item: T) => void;
  onHover: (i: number) => void;
  getKey: (item: T) => string;
  render: (item: T) => React.ReactNode;
  className?: string;
}) {
  return (
    <ul
      id={id}
      role="listbox"
      aria-label={label}
      hidden={!show}
      className={cn(
        "bg-card absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border py-1 text-left shadow-lg",
        className,
      )}
    >
      {items.map((item, i) => (
        <li
          key={getKey(item)}
          id={optionId(i)}
          role="option"
          aria-selected={i === active}
          className={cn(
            "flex cursor-pointer flex-col px-5 py-2.5",
            i === active ? "bg-highlight-soft" : "hover:bg-muted",
          )}
          // Keep focus in the input so the list doesn't close before the click.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(item)}
          onMouseEnter={() => onHover(i)}
        >
          {render(item)}
        </li>
      ))}
    </ul>
  );
}
