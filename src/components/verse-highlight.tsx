"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { parseVerseHash } from "@/lib/bible-reference";

/**
 * Wraps a list of verses (<p id="v16" ...>) and highlights the ones named in
 * the URL hash (#v16 or #v16-18), scrolling the first into view.
 *
 * It searches only inside its own wrapper, not the whole document: Next.js
 * keeps recently visited pages mounted but hidden (React <Activity>), so a
 * passage page and its chapter page can both have an element with id "v58".
 * Without JavaScript, the CSS :target style still highlights a single verse.
 */
export function VerseHighlight({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const apply = () => {
      root
        .querySelectorAll("[data-highlighted]")
        .forEach((el) => el.removeAttribute("data-highlighted"));
      const range = parseVerseHash(window.location.hash);
      if (!range) return;
      for (let n = range.from; n <= range.to; n++) {
        root.querySelector(`#v${n}`)?.setAttribute("data-highlighted", "");
      }
      root.querySelector(`#v${range.from}`)?.scrollIntoView({ block: "start" });
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
