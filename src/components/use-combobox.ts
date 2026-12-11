"use client";

import { type KeyboardEvent, useId, useState } from "react";

/**
 * Keyboard and ARIA wiring for a text box with a suggestion list (the
 * WAI-ARIA combobox pattern). Shared by the question search and the Bible
 * lookup so both behave and look the same:
 * - arrow keys move through suggestions, Enter picks the highlighted one,
 *   Escape closes the list;
 * - with nothing highlighted, Enter submits the form as usual.
 */
export function useCombobox<T>(matches: T[], onPick: (item: T) => void) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const showList = open && matches.length > 0;
  const optionId = (i: number) => `${listId}-${i}`;

  const pick = (item: T) => {
    setOpen(false);
    setActive(-1);
    onPick(item);
  };

  const inputProps = {
    role: "combobox" as const,
    autoComplete: "off",
    "aria-autocomplete": "list" as const,
    "aria-expanded": showList,
    "aria-controls": listId,
    "aria-activedescendant": showList && active >= 0 ? optionId(active) : undefined,
    onFocus: () => setOpen(true),
    // Delay so a click on a suggestion lands before the list closes.
    onBlur: () => setTimeout(() => setOpen(false), 150),
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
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
        pick(matches[active]);
      }
    },
  };

  /** Call from the input's onChange: reopens the list and clears the highlight. */
  const onType = () => {
    setOpen(true);
    setActive(-1);
  };

  return { listId, optionId, showList, active, setActive, pick, inputProps, onType };
}
