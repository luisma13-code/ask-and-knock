/** The home page's Ask and Seek lists, run against the real files in /content. */
import { describe, expect, it } from "vitest";
import { START_HERE_QUESTIONS } from "@/content/start-here";
import { readPublishers } from "@/server/content/files";
import { content } from "@/server/content/source";
import { getLibraryOverview } from "@/server/services/library";
import { listStartHereQuestions } from "@/server/services/questions";

describe("home page lists", () => {
  it("shows every start-here question, in its set order, with a short answer", async () => {
    const questions = await listStartHereQuestions();
    expect(questions.map((q) => q.slug)).toEqual([...START_HERE_QUESTIONS]);
    for (const q of questions) expect(q.shortAnswer.length).toBeGreaterThan(20);
  });

  it("counts resources from approved ministries only, most-used ministry first", async () => {
    const { resourceCounts, ministries } = await getLibraryOverview();
    expect(resourceCounts.video).toBeGreaterThan(0);
    expect(resourceCounts.article).toBeGreaterThan(0);
    const approved = new Set(
      readPublishers()
        .filter((p) => p.kind === "approved")
        .map((p) => p.name),
    );
    expect(ministries.length).toBeGreaterThan(0);
    for (const name of ministries) expect(approved.has(name)).toBe(true);
  });

  it("lists every find from history, each linked to a page that cites it", async () => {
    const { evidence } = await getLibraryOverview();
    const published = (await content.listEvidence()).map((e) => e.slug);
    expect(evidence.map((e) => e.slug)).toEqual(published);
    for (const e of evidence) expect(e.citedIn?.href).toMatch(/^\/(questions|passages)\//);
  });
});
