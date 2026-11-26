import { describe, expect, it } from "vitest";
import {
  DRAFT_SHORT_ANSWERS,
  SEED_CREATORS,
  SEED_ORGS,
  SEED_RESOURCES,
} from "@/server/db/seed-data";
import { externalUrlSchema, slugSchema } from "@/lib/schemas";

describe("seed data", () => {
  const orgSlugs = new Set(SEED_ORGS.map((o) => o.slug));

  it("has valid, unique slugs and https links", () => {
    const slugs = SEED_RESOURCES.map((r) => r.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const r of SEED_RESOURCES) {
      expect(slugSchema.safeParse(r.slug).success, r.slug).toBe(true);
      expect(externalUrlSchema.safeParse(r.url).success, r.url).toBe(true);
      expect(r.url.startsWith("https://"), r.url).toBe(true);
    }
  });

  it("credits a known organization and creator", () => {
    for (const r of SEED_RESOURCES) {
      expect(orgSlugs.has(r.org), r.slug).toBe(true);
      if (r.creator) expect(SEED_CREATORS[r.creator], r.creator).toBeDefined();
    }
  });

  it("gives each question exactly one Start here resource", () => {
    const starts = SEED_RESOURCES.flatMap((r) => r.links).filter((l) => l.role === "start_here");
    const questions = starts.map((l) => l.question);
    expect(new Set(questions).size).toBe(10);
    expect(questions).toHaveLength(10);
  });
});

describe("draft short answers", () => {
  it("covers every launch question with a brief answer", () => {
    const questions = new Set(SEED_RESOURCES.flatMap((r) => r.links.map((l) => l.question)));
    for (const q of questions) {
      const answer = DRAFT_SHORT_ANSWERS[q];
      expect(answer, q).toBeDefined();
      const words = answer.split(/\s+/).length;
      expect(words, q).toBeLessThanOrEqual(110);
    }
  });
});
