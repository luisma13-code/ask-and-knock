/**
 * Service tests against the local Supabase database.
 * They need `supabase start` and a seeded database (`npm run db:reset`).
 * Without DATABASE_URL they are skipped, so CI stays green until we add a
 * database to CI.
 */
import { afterAll, describe, expect, it } from "vitest";
import { getDb } from "@/server/db/client";
import { getPublishedQuestionBySlug, listPublishedQuestions } from "@/server/services/questions";
import { getPublishedResourceBySlug } from "@/server/services/resources";

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("question and resource services (seeded local DB)", () => {
  afterAll(async () => {
    // Close the pool so Vitest can exit.
    await getDb().$client.end();
  });

  it("lists the 10 published launch questions", async () => {
    const questions = await listPublishedQuestions();
    expect(questions).toHaveLength(10);
    expect(questions.map((q) => q.slug)).toContain("is-the-resurrection-historical");
  });

  it("loads a question page with resources grouped by role", async () => {
    const page = await getPublishedQuestionBySlug("does-god-exist");
    expect(page).not.toBeNull();
    expect(page!.resources.startHere?.slug).toBe("bethinking-does-god-exist");
    // Ordered by rank within the section.
    expect(page!.resources.goDeeper.map((r) => r.slug)).toEqual([
      "kalam-cosmological-argument-part-1",
      "leibniz-contingency-argument",
      "the-reason-for-god",
      "fine-tuning-of-the-universe",
      "turek-does-truth-exist-does-god-exist",
      "knechtle-what-is-enough-evidence-for-god",
    ]);
    expect(page!.resources.otherView).toHaveLength(2);
    expect(page!.answerReviewedAt).toBeNull();
  });

  it("returns null for an unknown question", async () => {
    expect(await getPublishedQuestionBySlug("no-such-question")).toBeNull();
  });

  it("loads a resource with its credits", async () => {
    const r = await getPublishedResourceBySlug("the-reason-for-god");
    expect(r?.organizationName).toBe("Penguin Random House");
    expect(r?.creatorName).toBe("Timothy Keller");
  });
});
