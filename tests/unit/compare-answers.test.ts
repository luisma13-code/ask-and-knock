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
      { label: "Bold in the answer", added: ["“New”"], removed: [], changed: [] },
      {
        label: "Verses",
        added: ["Romans 6:23"],
        removed: [live.verses[0].reference],
        changed: [],
      },
    ]);
  });

  it("lists a link that moves or goes away, even when the words stay the same", () => {
    const before = {
      ...live,
      answer_summary: "He [rose](/questions/a) and [lives](/questions/b).",
    };
    const after = { ...live, answer_summary: "He [rose](/questions/c) and lives." };
    const { wording, lists } = compareAnswers(before, after);
    expect([...wording.before, ...wording.after].some((p) => p.changed)).toBe(false);
    expect(lists).toEqual([
      {
        label: "Links in the answer",
        added: ["“rose” to /questions/c"],
        removed: ["“rose” to /questions/a", "“lives” to /questions/b"],
        changed: [],
      },
    ]);
  });

  it("puts a lost crisis line first", () => {
    const before = { ...live, show_crisis_line: true };
    const after = { ...live, show_crisis_line: false, question: "Is there a God?" };
    const { lists } = compareAnswers(before, after);
    expect(lists[0]).toEqual({
      label: "Crisis line",
      added: [],
      removed: ["Crisis line under the answer"],
      changed: [],
    });
  });

  it("lists a new topic and new Hebrew or Greek notes", () => {
    const note = {
      word: "λόγος",
      transliteration: "logos",
      language: "greek" as const,
      reference: "John 1:1",
      text: "It means word.",
      source: live.sources[0],
    };
    const before = { ...live, category: "gods-existence" as const, language_notes: undefined };
    const after = { ...before, category: "the-bible" as const, language_notes: [note] };
    expect(compareAnswers(before, after).lists).toEqual([
      { label: "Hebrew and Greek notes", added: ["logos, John 1:1"], removed: [], changed: [] },
      { label: "Topic", added: ["The Bible"], removed: ["God’s existence"], changed: [] },
    ]);
  });

  it("tells an edited resource from another one with the same title", () => {
    const [first, ...rest] = live.resources;
    const video = { ...first, url: "https://www.youtube.com/watch?v=x", type: "video" as const };
    const label = `${first.title} (${first.type}, ${first.organization})`;
    const before = { ...live, resources: [first, video, ...rest] };
    const after = { ...live, resources: [{ ...first, summary: "New summary." }, ...rest] };
    expect(compareAnswers(before, after).lists).toEqual([
      {
        label: "Resources",
        added: [],
        removed: [`${first.title} (video, ${first.organization})`],
        changed: [`${label}: summary`],
      },
    ]);
  });
});
