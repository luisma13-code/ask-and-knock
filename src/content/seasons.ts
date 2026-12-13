/**
 * The seasons that can appear on the home page. A question joins one with
 * `seasons: [christmas]` in its file. Adding a season means adding it here and
 * giving it a design in src/components/season-panel.tsx.
 * Pure module: the setting and the questions are read in src/server/services/seasons.ts.
 */
export type Season = {
  slug: string;
  name: string;
  /** Headline of the panel and of the season's own page. */
  heading: string;
  /** Question slugs the panel shows first, in this order. Other tagged questions follow. */
  featured: string[];
  /** Quoted in full. tests/unit/seasons.test.ts checks it against the BSB text. */
  verse: { reference: string; text: string; href: string };
  /**
   * First and last day shown, as YYYY-MM-DD, for the season that starts in `year`.
   * A function, so holidays that move can be calculated for any year.
   */
  window: (year: number) => { start: string; end: string };
};

export const SEASON_SLUGS = ["christmas"] as const;
export type SeasonSlug = (typeof SEASON_SLUGS)[number];

export const SEASONS: ReadonlyArray<Season & { slug: SeasonSlug }> = [
  {
    slug: "christmas",
    name: "Christmas",
    heading: "What happened in Bethlehem, and does it matter?",
    featured: [
      "what-is-the-real-meaning-of-christmas",
      "is-christmas-a-pagan-holiday",
      "was-jesus-really-born-of-a-virgin",
      "did-luke-get-the-census-wrong",
      "who-were-the-wise-men",
      "what-was-the-star-of-bethlehem",
      "why-did-god-become-a-man",
    ],
    verse: {
      reference: "Luke 2:11",
      text: "Today in the city of David a Savior has been born to you. He is Christ the Lord!",
      href: "/passages/luke-2-1-14",
    },
    window: (year) => ({ start: `${year}-12-01`, end: `${year + 1}-01-06` }),
  },
];

/** A season with fewer published questions than this stays hidden everywhere. */
export const MIN_SEASON_QUESTIONS = 3;
/** The home page shows at most this many; the season's own page lists them all. */
export const MAX_PANEL_QUESTIONS = 6;

export function getSeason(slug: string) {
  return SEASONS.find((s) => s.slug === slug) ?? null;
}

/** The calendar day in US Eastern time, as YYYY-MM-DD, so plain string comparison works. */
function easternDay(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** The season whose dates include this moment, or null. */
export function seasonByDate(now: Date) {
  const today = easternDay(now);
  const year = Number(today.slice(0, 4));
  return (
    SEASONS.find((s) =>
      // Christmas runs into January, so last year's season counts too.
      [year - 1, year].some((y) => {
        const { start, end } = s.window(y);
        return start <= today && today <= end;
      }),
    ) ?? null
  );
}

/**
 * Applies the SEASON setting: "off" hides every season, a season's name shows
 * it whatever the date, and "auto", empty or an unknown word follows the dates.
 */
export function pickSeason(setting: string | undefined, now: Date) {
  const value = setting?.trim().toLowerCase() ?? "";
  if (value === "off") return null;
  return getSeason(value) ?? seasonByDate(now);
}
