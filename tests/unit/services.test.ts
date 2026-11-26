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
    expect(page!.resources.startHere?.slug).toBe("sample-article-introduction");
    expect(page!.resources.goDeeper).toHaveLength(1);
    expect(page!.resources.objection).toHaveLength(1);
  });

  it("returns null for an unknown question", async () => {
    expect(await getPublishedQuestionBySlug("no-such-question")).toBeNull();
  });

  it("loads a resource with its credits", async () => {
    const r = await getPublishedResourceBySlug("sample-video-longer-talk");
    expect(r?.organizationName).toBe("Example Ministry");
    expect(r?.creatorName).toBe("Sample Author");
  });
});
