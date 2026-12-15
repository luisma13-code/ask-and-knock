/** Search service tests, run against the real files in /content. */
import { describe, expect, it } from "vitest";
import { isStrongMatch, normalizeQuery, queryTerms, search } from "@/server/services/search";

describe("normalizeQuery", () => {
  it("trims, collapses spaces and caps length", () => {
    expect(normalizeQuery("  is   jesus  god ")).toBe("is jesus god");
    expect(normalizeQuery(["first", "second"])).toBe("first");
    expect(normalizeQuery(undefined)).toBe("");
    expect(normalizeQuery("x".repeat(500))).toHaveLength(100);
  });
});

describe("search (content files)", () => {
  it("finds questions and resources for a plain word", async () => {
    const r = await search("Jesus");
    expect(r.questions.map((q) => q.slug)).toEqual(
      expect.arrayContaining(["did-jesus-really-exist", "is-jesus-really-god"]),
    );
    expect(r.resources.length).toBeGreaterThan(0);
  });

  it("ranks the best question first", async () => {
    const r = await search("is the bible reliable");
    expect(r.questions[0]?.slug).toBe("is-the-bible-reliable");
  });

  it("finds pages by a transliterated Hebrew word", async () => {
    expect((await search("Yeshua")).questions[0]?.slug).toBe(
      "if-his-name-was-yeshua-why-do-we-say-jesus",
    );
    // "nephesh" appears only in a language note, not in the answer or title.
    expect((await search("nephesh")).questions[0]?.slug).toBe("am-i-more-than-my-brain");
  });

  it("tolerates a misspelling", async () => {
    const r = await search("ressurection");
    expect(r.questions.map((q) => q.slug)).toContain("is-the-resurrection-historical");
  });

  it("matches a prefix and a ministry name", async () => {
    expect((await search("resurr")).questions[0]?.slug).toBe("is-the-resurrection-historical");
    const r = await search("Knechtle");
    expect(r.resources.some((x) => x.organizationName === "Give Me An Answer")).toBe(true);
  });

  it("returns nothing for gibberish or an empty query", async () => {
    expect((await search("zzqxwv")).questions).toHaveLength(0);
    expect(await search("   ")).toEqual({ query: "", questions: [], resources: [], match: "none" });
  });

  it("is safe with quotes and operators in the query", async () => {
    await expect(search(`"god" OR -evil ' ; drop table question`)).resolves.toBeDefined();
  });
});

describe("match strength", () => {
  it("keeps only the meaningful words of a query", () => {
    expect(queryTerms("Is it ok to eat pork?")).toEqual(["eat", "pork"]);
    expect(queryTerms("Should I really trust the Bible?")).toEqual(["trust", "bible"]);
  });

  it("needs every word of a short query, and all but one of a long one", () => {
    expect(isStrongMatch(2, 2)).toBe(true);
    expect(isStrongMatch(2, 3)).toBe(false);
    expect(isStrongMatch(3, 4)).toBe(true);
    expect(isStrongMatch(2, 4)).toBe(false);
    expect(isStrongMatch(0, 0)).toBe(false);
  });

  // Questions a visitor asked that we haven't answered yet (2026-12-14). They must
  // say so honestly instead of passing off loosely related pages as the answer.
  it.each([
    "Can I pray to the Virgin Mary?",
    "Is it ok to eat pork?",
    "Is it ok to go to a strip club?",
    // "drink" appears only in an answer's text ("a drink can change both").
    "Is it ok to drink?",
  ])("labels %s as not answered yet, without resources", async (q) => {
    const r = await search(q);
    expect(r.match).not.toBe("strong");
    expect(r.questions.length).toBeLessThanOrEqual(5);
    expect(r.resources).toEqual([]);
  });

  it("says none when nothing matches", async () => {
    expect((await search("zzqxwv")).match).toBe("none");
  });

  it.each([
    ["Is God real?", "does-god-exist"],
    ["Why do bad things happen to good people?", "why-does-god-allow-suffering-and-evil"],
    ["Is being gay a sin?", "what-does-the-bible-say-about-homosexuality"],
    ["Did Jesus rise from the dead?", "is-the-resurrection-historical"],
    ["Is hell real?", "how-can-a-loving-god-send-people-to-hell"],
  ])("finds %s through its other phrasings", async (q, slug) => {
    const r = await search(q);
    expect(r.match).toBe("strong");
    expect(r.questions[0]?.slug).toBe(slug);
  });
});
