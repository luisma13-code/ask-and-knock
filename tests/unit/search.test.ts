/** Search service tests. The DB-backed ones need a seeded local database. */
import { afterAll, describe, expect, it } from "vitest";
import { getDb } from "@/server/db/client";
import { normalizeQuery, search } from "@/server/services/search";

describe("normalizeQuery", () => {
  it("trims, collapses spaces and caps length", () => {
    expect(normalizeQuery("  is   jesus  god ")).toBe("is jesus god");
    expect(normalizeQuery(["first", "second"])).toBe("first");
    expect(normalizeQuery(undefined)).toBe("");
    expect(normalizeQuery("x".repeat(500))).toHaveLength(100);
  });
});

describe.skipIf(!process.env.DATABASE_URL)("search (seeded local DB)", () => {
  afterAll(async () => {
    await getDb().$client.end();
  });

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

  it("tolerates a misspelling", async () => {
    const r = await search("ressurection");
    expect(r.questions.map((q) => q.slug)).toContain("is-the-resurrection-historical");
  });

  it("returns nothing for gibberish or an empty query", async () => {
    expect((await search("zzqxwv")).questions).toHaveLength(0);
    expect(await search("   ")).toEqual({ query: "", questions: [], resources: [] });
  });

  it("is safe with quotes and operators in the query", async () => {
    await expect(search(`"god" OR -evil ' ; drop table question`)).resolves.toBeDefined();
  });
});
