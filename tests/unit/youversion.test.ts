import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BIBLE_BOOKS } from "@/content/bible-books";
import verseCounts from "@/content/verse-counts.json";
import {
  chapterCompareLinks,
  compareUrl,
  MAX_COMPARED_VERSES,
  passageId,
  readUrl,
  usfmCode,
  verseRuns,
} from "@/lib/youversion";
import { getTranslations, sharedMaxAge } from "@/server/services/translations";

describe("YouVersion references", () => {
  it("has the right code for every kind of book", () => {
    expect(new Set(BIBLE_BOOKS.map((b) => usfmCode(b.slug))).size).toBe(66);
    const codes = ["genesis", "song-of-solomon", "ezekiel", "nahum", "malachi", "matthew"];
    expect(codes.map(usfmCode)).toEqual(["GEN", "SNG", "EZK", "NAM", "MAL", "MAT"]);
    expect(["john", "philippians", "james", "1-john", "jude", "revelation"].map(usfmCode)).toEqual([
      "JHN",
      "PHP",
      "JAS",
      "1JN",
      "JUD",
      "REV",
    ]);
  });

  it("builds passage ids and links", () => {
    expect(passageId("matthew", 7, 7, 11)).toBe("MAT.7.7-11");
    expect(passageId("1-john", 4, 8)).toBe("1JN.4.8");
    expect(readUrl(111, "MAT.7.7-11")).toBe("https://www.bible.com/bible/111/MAT.7.7-11");
    expect(compareUrl("1JN.4.8")).toBe("https://www.bible.com/bible/compare/1JN.4.8");
  });

  it("groups verses into unbroken runs", () => {
    expect(verseRuns([14, 1, 15])).toEqual([
      [1, 1],
      [14, 15],
    ]);
  });
});

describe("chapterCompareLinks", () => {
  const ranges = (slug: string, chapter: number, last: number) =>
    chapterCompareLinks(slug, chapter, last).map((l) => l.url.split("/").pop());

  it("compares the whole chapter as a verse range, which YouVersion needs", () => {
    expect(chapterCompareLinks("john", 3, 36)).toEqual([
      { from: 1, to: 36, url: "https://www.bible.com/bible/compare/JHN.3.1-36" },
    ]);
    expect(ranges("psalms", 9, 50)).toEqual(["PSA.9.1-50"]);
  });

  it("splits a chapter YouVersion finds too long, without losing a verse", () => {
    expect(ranges("luke", 24, 53)).toEqual(["LUK.24.1-50", "LUK.24.51-53"]);
    expect(ranges("john", 1, 51)).toEqual(["JHN.1.1-50", "JHN.1.51"]);
    expect(ranges("psalms", 119, 176)).toEqual([
      "PSA.119.1-50",
      "PSA.119.51-100",
      "PSA.119.101-150",
      "PSA.119.151-176",
    ]);
  });

  it("covers every verse of every chapter, within what YouVersion shows", () => {
    for (const [slug, counts] of Object.entries(verseCounts)) {
      counts.forEach((last, i) => {
        const links = chapterCompareLinks(slug, i + 1, last);
        expect(links[0]?.from).toBe(1);
        expect(links.at(-1)?.to).toBe(last);
        links.forEach((l, n) => {
          expect(l.to - l.from).toBeLessThan(MAX_COMPARED_VERSES);
          if (n > 0) expect(l.from).toBe(links[n - 1]!.to + 1);
        });
      });
    }
  });
});

describe("sharedMaxAge", () => {
  const age = (cc: string, extra = {}) =>
    sharedMaxAge(new Headers({ "cache-control": cc, ...extra }));
  it("reuses only what YouVersion allows", () => {
    expect(age("public, max-age=86400")).toBe(86400);
    expect(age("max-age=100", { age: "40" })).toBe(60);
    expect(age("private, max-age=100")).toBe(0);
    expect(age("no-store")).toBe(0);
    expect(sharedMaxAge(new Headers())).toBe(0);
  });
});

describe("getTranslations", () => {
  const json = (body: unknown, maxAge = 600) =>
    Response.json(body, { headers: { "cache-control": `public, max-age=${maxAge}` } });
  // The key may use NIV and ASV. ASV has no notice. 3034 is a Bible we don't compare.
  const list = {
    data: [
      { id: 111, copyright: "NIV notice" },
      { id: 12, copyright: null, promotional_content: "" },
      { id: 3034, copyright: "BSB notice" },
    ],
  };
  const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    vi.stubEnv("YVP_APP_KEY", "test-key");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockImplementation(async (url) =>
      url.includes("/passages/") ? json({ content: " Verse text. " }, 300) : json(list),
    );
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("returns licensed translations that have a copyright notice", async () => {
    const result = await getTranslations("john-1-1-14");
    expect(result?.maxAge).toBe(300);
    expect(result?.translations).toEqual([
      {
        id: 111,
        label: "NIV",
        name: "New International Version",
        attribution: "NIV notice",
        passages: [
          { verses: "1", text: "Verse text." },
          { verses: "14", text: "Verse text." },
        ],
      },
    ]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toContain(
      "https://api.youversion.com/v1/bibles/111/passages/JHN.1.14?format=text",
    );
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ "X-YVP-App-Key": "test-key" });
  });

  it("asks for nothing without a key, or for a passage that isn't on the site", async () => {
    expect(await getTranslations("no-such-passage")).toBeNull();
    vi.stubEnv("YVP_APP_KEY", "");
    expect(await getTranslations("john-1-1-14")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails when YouVersion does, so the page can fall back to links", async () => {
    fetchMock.mockResolvedValue(new Response("Rate limit exceeded.", { status: 429 }));
    await expect(getTranslations("john-1-1-14")).rejects.toThrow("429");
  });
});
