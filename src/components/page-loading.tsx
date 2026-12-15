"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  endNavigation,
  isLoading,
  startNavigation,
  startStreaming,
  subscribe,
} from "@/lib/page-loading";

/** Quick pages never show the door, so it doesn't flicker. */
const DELAY_MS = 350;

/** The opening door, shown over the page when the next one takes a while. Lives in the root layout. */
export function PageLoading() {
  const loading = useSyncExternalStore(subscribe, isLoading, () => false);
  const url = `${usePathname()}?${useSearchParams()}`;

  // The address changed, so the new page has arrived.
  useEffect(() => endNavigation(), [url]);

  useEffect(() => {
    // Capture phase: runs before next/link handles the click.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.("a");
      if (!link?.href || (link.target && link.target !== "_self") || link.download) return;
      // Links that open something on this page instead of leaving it (the header search icon).
      if (link.hasAttribute("data-no-loading")) return;
      startNavigation(link.href);
    };
    // Coming back with the Back button can restore the page as it was left.
    const onPageShow = () => endNavigation();

    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return loading ? <DelayedDoor /> : null;
}

function DelayedDoor() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShow(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);
  if (!show) return null;

  return (
    <div
      role="status"
      className="animate-in fade-in bg-background/75 pointer-events-none fixed inset-0 z-50 grid place-items-center backdrop-blur-[2px] duration-200"
    >
      <div>
        <DoorOpening />
        <span className="sr-only">Loading…</span>
      </div>
    </div>
  );
}

/** The logo's door, swinging open. Styles and the reduced-motion version are in globals.css. */
function DoorOpening() {
  return (
    <div className="door-opening" aria-hidden>
      <div className="door-opening-light" />
      <div className="door-opening-leaf">
        <span className="door-opening-knob" />
      </div>
    </div>
  );
}

/** Placeholder while a page's content streams in. Holds the space and asks for the door. */
export function PageLoadingSpace() {
  useEffect(() => startStreaming(), []);
  return <div className="min-h-[80dvh]" />;
}
