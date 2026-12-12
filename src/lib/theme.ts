/**
 * Light and dark mode.
 *
 * The site follows the visitor's system setting until they press the switch.
 * Their choice is saved as "light" or "dark" in localStorage and applied as
 * <html data-theme="…">, which src/app/globals.css reads.
 */
export const THEME_KEY = "theme";

export type Theme = "light" | "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

/**
 * Runs in <head> before the first paint, so a saved choice never flashes the
 * wrong colors. See node_modules/next/dist/docs, "Preventing Flash".
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

/**
 * What pressing the switch does. `saved` is null when the new theme matches
 * the system, so going back to it also goes back to following the system.
 */
export function switchTheme(saved: Theme | null, system: Theme): { saved: Theme | null } {
  const next: Theme = (saved ?? system) === "dark" ? "light" : "dark";
  return { saved: next === system ? null : next };
}
