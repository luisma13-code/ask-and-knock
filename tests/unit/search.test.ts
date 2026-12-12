/** Search service tests, run against the real files in /content. */
import { describe, expect, it } from "vitest";
import { normalizeQuery, search } from "@/server/services/search";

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
    expect(await search("   ")).toEqual({ query: "", questions: [], resources: [] });
  });

  it("is safe with quotes and operators in the query", async () => {
    await expect(search(`"god" OR -evil ' ; drop table question`)).resolves.toBeDefined();
  });
});
