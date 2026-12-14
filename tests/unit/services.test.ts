/** Service tests, run against the real files in /content. */
import { describe, expect, it } from "vitest";
import { getPublishedQuestionBySlug, listPublishedQuestions } from "@/server/services/questions";
import { getPublishedResourceBySlug } from "@/server/services/resources";

describe("question and resource services (content files)", () => {
  it("lists published questions in category order", async () => {
    const questions = await listPublishedQuestions();
    expect(questions.length).toBeGreaterThanOrEqual(10);
    expect(questions.map((q) => q.slug)).toContain("is-the-resurrection-historical");
    expect(questions[0]?.categorySlug).toBe("gods-existence");
  });

  it("loads a question page with resources grouped by role, in file order", async () => {
    const page = await getPublishedQuestionBySlug("does-god-exist");
    expect(page).not.toBeNull();
    expect(page!.categoryName).toBe("God’s existence");
    expect(page!.resources.startHere?.slug).toBe("bethinking-does-god-exist");
    expect(page!.resources.goDeeper.map((r) => r.slug)).toEqual([
      "kalam-cosmological-argument-part-1",
      "leibniz-contingency-argument",
      "the-reason-for-god",
      "fine-tuning-of-the-universe",
      "turek-does-truth-exist-does-god-exist",
      "knechtle-what-is-enough-evidence-for-god",
    ]);
    expect(page!.resources.otherView).toHaveLength(2);
    expect(page!.review).toBeNull();
  });

  it("explains the Greek and Hebrew behind the word-study answers", async () => {
    const word = await getPublishedQuestionBySlug("what-does-the-bible-mean-by-the-word");
    expect(word?.languageNotes.map((n) => n.transliteration)).toEqual([
      "logos",
      "dabar",
      "eskenosen",
    ]);
    const blessed = await getPublishedQuestionBySlug("what-does-blessed-mean-in-the-beatitudes");
    expect(blessed?.languageNotes.map((n) => n.transliteration)).toEqual([
      "makarios",
      "ashre",
      "barak",
    ]);
  });

  it("links the Ethiopian Bible answer from the questions on canon", async () => {
    for (const slug of [
      "which-books-are-not-in-the-bible-and-why",
      "what-does-it-mean-for-a-book-to-be-canon",
    ]) {
      const page = await getPublishedQuestionBySlug(slug);
      expect(page?.related.map((q) => q.slug)).toContain("what-is-the-ethiopian-bible");
    }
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

describe("passage service (content files)", () => {
  it("loads a passage with its notes and the questions that quote it", async () => {
    const { getPublishedPassageBySlug } = await import("@/server/services/passages");
    const p = await getPublishedPassageBySlug("1-corinthians-15-1-11");
    expect(p?.book.name).toBe("1 Corinthians");
    expect(p?.verses).toHaveLength(11);
    expect(p?.notes.length).toBeGreaterThanOrEqual(2);
    expect(p?.questions.map((q) => q.slug)).toEqual(
      expect.arrayContaining(["did-jesus-really-exist", "is-the-resurrection-historical"]),
    );
  });

  it("loads a passage's evidence in file order and marks museum sources", async () => {
    const { getPublishedPassageBySlug } = await import("@/server/services/passages");
    const p = await getPublishedPassageBySlug("john-18-33-38");
    expect(p?.evidence.map((e) => e.slug)).toEqual(["rylands-fragment-of-john", "pilate-stone"]);
    expect(p?.evidence[0].sources.map((s) => s.museum)).toEqual([true, false]);
    expect(p?.evidence[0].review).toBeNull();
    expect((await getPublishedPassageBySlug("1-corinthians-15-1-11"))?.evidence).toEqual([]);
  });
});
