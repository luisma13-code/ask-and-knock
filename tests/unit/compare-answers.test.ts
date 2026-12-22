/** The old-and-new comparison on the private page for a draft of a live answer. */
import { describe, expect, it } from "vitest";
import { compareAnswers, compareWords } from "@/lib/compare-answers";
import { fileContentSource } from "@/server/content/source";

const live = (await fileContentSource.listQuestions()).find((q) => q.slug === "does-god-exist")!;

describe("comparing a draft with the live answer", () => {
  it("marks only the words that differ", () => {
    expect(compareWords("God is love today", "God is always love")).toEqual({
      before: [
        { text: "God is love", changed: false },
        { text: "today", changed: true },
      ],
      after: [
        { text: "God is", changed: false },
        { text: "always", changed: true },
        { text: "love", changed: false },
      ],
    });
  });

  it("finds nothing when the draft is the same", () => {
    const { wording, lists } = compareAnswers(live, live);
    expect([...wording.before, ...wording.after].some((p) => p.changed)).toBe(false);
    expect(lists).toEqual([]);
  });

  it("compares the words without their styling, and lists added and removed verses", () => {
    const draft = {
      ...live,
      answer_summary: `**New** ${live.answer_summary}`,
      verses: [...live.verses.slice(1), { ...live.verses[0], reference: "Romans 6:23" }],
    };
    const { wording, lists } = compareAnswers(live, draft);
    expect(wording.after[0]).toEqual({ text: "New", changed: true });
    expect(wording.before.every((p) => !p.changed)).toBe(true);
    expect(lists).toEqual([
      { label: "Verses", added: ["Romans 6:23"], removed: [live.verses[0].reference] },
    ]);
  });
});
