import { afterEach, describe, expect, it, vi } from "vitest";
import { parseReference } from "@/lib/bible-reference";
import { MIN_SEASON_QUESTIONS, pickSeason, seasonByDate, SEASONS } from "@/content/seasons";
import { getVerseText } from "@/server/content/bible";
import { fileContentSource } from "@/server/content/source";
import { getCurrentSeason, getSeasonBySlug, listSeasonSlugs } from "@/server/services/seasons";

const JULY = new Date("2027-07-20T12:00:00Z");
const DECEMBER = new Date("2026-12-13T12:00:00Z");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("season dates", () => {
  it("shows Christmas from December 1 to January 6, in US Eastern time", () => {
    // Eastern time is five hours behind UTC in winter.
    expect(seasonByDate(new Date("2026-12-01T04:59:59Z"))).toBeNull();
    expect(seasonByDate(new Date("2026-12-01T05:00:00Z"))?.slug).toBe("christmas");
    expect(seasonByDate(new Date("2027-01-01T12:00:00Z"))?.slug).toBe("christmas");
    expect(seasonByDate(new Date("2027-01-07T04:59:59Z"))?.slug).toBe("christmas");
    expect(seasonByDate(new Date("2027-01-07T05:00:00Z"))).toBeNull();
  });

  it("works for any year and shows nothing out of season", () => {
    expect(seasonByDate(new Date("2031-12-25T12:00:00Z"))?.slug).toBe("christmas");
    expect(seasonByDate(JULY)).toBeNull();
  });
});

describe("Martin Luther King Jr. Day", () => {
  it("shows from a week before the third Monday in January through that Monday", () => {
    const season = SEASONS.find((s) => s.slug === "martin-luther-king-jr-day")!;
    expect(season.window(2027)).toEqual({ start: "2027-01-11", end: "2027-01-18" });
    // January 1 is a Monday in 2029 and a Tuesday in 2030: the earliest and latest dates.
    expect(season.window(2029)).toEqual({ start: "2029-01-08", end: "2029-01-15" });
    expect(season.window(2030)).toEqual({ start: "2030-01-14", end: "2030-01-21" });

    expect(seasonByDate(new Date("2027-01-11T04:59:59Z"))).toBeNull();
    expect(seasonByDate(new Date("2027-01-11T05:00:00Z"))?.slug).toBe(season.slug);
    expect(seasonByDate(new Date("2027-01-19T04:59:59Z"))?.slug).toBe(season.slug);
    expect(seasonByDate(new Date("2027-01-19T05:00:00Z"))).toBeNull();
  });
});

it("never shows two seasons on the same day", () => {
  for (let year = 2026; year < 2056; year++) {
    const windows = SEASONS.flatMap((s) => [s.window(year), s.window(year + 1)]).toSorted((a, b) =>
      a.start.localeCompare(b.start),
    );
    windows.slice(1).forEach((w, i) => expect(w.start > windows[i].end).toBe(true));
  }
});

describe("the SEASON setting", () => {
  it("can force a season or turn every season off", () => {
    expect(pickSeason("christmas", JULY)?.slug).toBe("christmas");
    expect(pickSeason(" Christmas ", JULY)?.slug).toBe("christmas");
    expect(pickSeason("off", DECEMBER)).toBeNull();
  });

  it("follows the dates when it is auto, missing or misspelled", () => {
    for (const setting of [undefined, "", "auto", "chrismas"]) {
      expect(pickSeason(setting, DECEMBER)?.slug).toBe("christmas");
      expect(pickSeason(setting, JULY)).toBeNull();
    }
  });

  it("is read from the environment", async () => {
    vi.stubEnv("SEASON", "off");
    expect(await getCurrentSeason(DECEMBER)).toBeNull();
    vi.stubEnv("SEASON", "christmas");
    expect((await getCurrentSeason(JULY))?.season.slug).toBe("christmas");
  });
});

describe("season questions", () => {
  it("lists the questions tagged for Christmas", async () => {
    const data = await getSeasonBySlug("christmas");
    expect(data?.questions.map((q) => q.slug)).toEqual(
      expect.arrayContaining([
        "did-jesus-fulfill-old-testament-prophecy",
        "does-isaiah-7-14-say-virgin-or-young-woman",
        "was-jesus-copied-from-pagan-myths",
      ]),
    );
    expect(data?.questions.map((q) => q.slug)).not.toContain("does-god-exist");
    expect(await getSeasonBySlug("no-such-season")).toBeNull();
  });

  it("puts the featured questions first, in order", async () => {
    for (const { slug, featured } of SEASONS) {
      const slugs = (await getSeasonBySlug(slug))!.questions.map((q) => q.slug);
      expect(slugs.slice(0, featured.length)).toEqual(featured);
    }
  });

  it("hides a season with too few questions, even when the setting names it", async () => {
    const tagged = (await fileContentSource.listQuestions()).filter((q) =>
      q.seasons?.includes("christmas"),
    );
    vi.spyOn(fileContentSource, "listQuestions").mockResolvedValue(
      tagged.slice(0, MIN_SEASON_QUESTIONS - 1),
    );
    vi.stubEnv("SEASON", "christmas");
    expect(await getCurrentSeason(DECEMBER)).toBeNull();
    expect(await listSeasonSlugs()).toEqual([]);
  });
});

it("quotes each season's verse exactly from the BSB", async () => {
  for (const { verse } of SEASONS) {
    const ref = parseReference(verse.reference)!;
    expect(verse.text).toBe(getVerseText(ref.book.slug, ref.chapter, ref.verse!));
    const passage = await fileContentSource.getPassage(verse.href.replace("/passages/", ""));
    expect(passage?.focus_verses).toContain(ref.verse);
  }
});
