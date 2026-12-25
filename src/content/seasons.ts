/**
 * The seasons that can appear on the home page. A question joins one with
 * `seasons: [christmas]` in its file. Adding a season means adding it here and
 * giving it a design in src/components/season-panel.tsx.
 * Pure module: the setting and the questions are read in src/server/services/seasons.ts.
 */
export type Season = {
  slug: string;
  name: string;
  /**
   * How it looks: "full" is the deep blue panel for the main seasons, "light" is
   * a smaller card for holidays that last about a week.
   */
  display: "full" | "light";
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

// next.config.ts gives each of these a short link, such as /christmas.
export const SEASON_SLUGS = ["christmas", "martin-luther-king-jr-day"] as const;
export type SeasonSlug = (typeof SEASON_SLUGS)[number];

const DAY_MS = 24 * 60 * 60 * 1000;

/** From a week before the nth Monday of a month (January is 1) through the Monday itself. */
function weekToMonday(year: number, month: number, nth: number) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const daysToMonday = (8 - first.getUTCDay()) % 7;
  const monday = first.getTime() + (daysToMonday + (nth - 1) * 7) * DAY_MS;
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  return { start: day(monday - 7 * DAY_MS), end: day(monday) };
}

export const SEASONS: ReadonlyArray<Season & { slug: SeasonSlug }> = [
  {
    slug: "christmas",
    name: "Christmas",
    display: "full",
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
  {
    slug: "martin-luther-king-jr-day",
    name: "Martin Luther King Jr. Day",
    display: "light",
    // About what the Bible teaches on justice, dignity and freedom, not about the man.
    heading: "Where does justice come from?",
    featured: [
      "what-does-the-bible-say-about-racism",
      "does-god-care-about-justice",
      "do-human-rights-come-from-god",
      "what-does-the-bible-mean-by-freedom",
      "is-it-ever-right-to-break-an-unjust-law",
    ],
    verse: {
      reference: "Amos 5:24",
      text: "But let justice roll on like a river, and righteousness like an ever-flowing stream.",
      href: "/passages/amos-5-21-24",
    },
    // The third Monday in January.
    window: (year) => weekToMonday(year, 1, 3),
  },
];

/** A season with fewer published questions than this stays hidden everywhere. */
export const MIN_SEASON_QUESTIONS = 3;
/** The home page shows at most this many; the season's own page lists them all. */
export const MAX_PANEL_QUESTIONS = { full: 6, light: 3 };

/** The address to print and share, e.g. /christmas. next.config.ts sends it to the season's page. */
export const seasonShortPath = (slug: string) => `/${slug}`;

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
