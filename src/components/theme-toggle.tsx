"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";
import { isTheme, switchTheme, THEME_KEY, type Theme } from "@/lib/theme";

function readSaved(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null; // storage can be blocked, e.g. in some private windows
  }
}

function apply(saved: Theme | null) {
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  else document.documentElement.removeAttribute("data-theme");
}

/** Switches between light and dark. CSS picks the icon, so it is right before JavaScript loads. */
export function ThemeToggle() {
  // In development React clears the attribute once on remount; this puts it back.
  useLayoutEffect(() => apply(readSaved()), []);

  function toggle() {
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    // The attribute is the current state even when storage is blocked.
    const current = document.documentElement.getAttribute("data-theme");
    const { saved } = switchTheme(isTheme(current) ? current : null, system);
    apply(saved);
    try {
      if (saved) localStorage.setItem(THEME_KEY, saved);
      else localStorage.removeItem(THEME_KEY);
    } catch {
      // Not saved, but the switch still works for this page view.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Switch between light and dark mode"
      className="text-muted-foreground hover:bg-secondary hover:text-foreground grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition-colors"
    >
      <Moon className="size-5 dark:hidden" aria-hidden />
      <Sun className="hidden size-5 dark:block" aria-hidden />
    </button>
  );
}
