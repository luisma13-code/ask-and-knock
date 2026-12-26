/** The old-and-new comparison on the private page for a draft of a live answer. */
import { describe, expect, it } from "vitest";
import { compareAnswers, compareWords, type ListedItem, withStyling } from "@/lib/compare-answers";
import { fileContentSource } from "@/server/content/source";

const live = (await fileContentSource.listQuestions()).find((q) => q.slug === "does-god-exist")!;

/** The comparison's lists as the owner reads them, without how each line is styled. */
const listLabels = (...versions: Parameters<typeof compareAnswers>) => {
  const labels = (items: ListedItem[]) => items.map((x) => x.label);
  return compareAnswers(...versions).lists.map((l) => ({
    label: l.label,
    added: labels(l.added),
    removed: labels(l.removed),
    changed: labels(l.changed),
  }));
};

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
    const { wording } = compareAnswers(live, draft);
    expect(wording.after[0]).toEqual({ parts: [{ kind: "strong", text: "New" }], changed: true });
    expect(wording.before.every((p) => !p.changed)).toBe(true);
    expect(listLabels(live, draft)).toEqual([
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
    const { wording } = compareAnswers(before, after);
    expect([...wording.before, ...wording.after].some((p) => p.changed)).toBe(false);
    expect(listLabels(before, after)).toEqual([
      {
        label: "Links in the answer",
        added: ["“rose” to /questions/c"],
        removed: ["“rose” to /questions/a", "“lives” to /questions/b"],
        changed: [],
      },
    ]);
  });

  it("keeps bold and links on the compared words, even when a change cuts through them", () => {
    const before = "God is **very  good**. [Read this](/questions/a) now.";
    const after = "God is **always good**. [Read that](/questions/a) now.";
    const words = compareWords(
      "God is very good. Read this now.",
      "God is always good. Read that now.",
    );
    expect(withStyling(words.before, before).map((r) => r.parts)).toEqual([
      [{ kind: "text", text: "God is" }],
      [{ kind: "strong", text: "very" }],
      [
        { kind: "strong", text: "good" },
        { kind: "text", text: ". " },
        { kind: "link", text: "Read", href: "/questions/a" },
      ],
      [{ kind: "link", text: "this", href: "/questions/a" }],
      [{ kind: "text", text: "now." }],
    ]);
    expect(withStyling(words.after, after)[1]).toEqual({
      parts: [{ kind: "strong", text: "always" }],
      changed: true,
    });
  });

  it("gives a verse's words along with its reference", () => {
    const [verse, ...others] = live.verses;
    const draft = { ...live, verses: [{ ...verse, text: "New words." }, ...others] };
    expect(compareAnswers(live, draft).lists[0].changed).toEqual([
      { label: `${verse.reference}: text`, show: { kind: "verse", text: "New words." } },
    ]);
  });

  it("puts a lost crisis line first", () => {
    const before = { ...live, show_crisis_line: true };
    const after = { ...live, show_crisis_line: false, question: "Is there a God?" };
    expect(listLabels(before, after)[0]).toEqual({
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
    expect(listLabels(before, after)).toEqual([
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
    expect(listLabels(before, after)).toEqual([
      {
        label: "Resources",
        added: [],
        removed: [`${first.title} (video, ${first.organization})`],
        changed: [`${label}: summary`],
      },
    ]);
  });

  it("says when the numbered tests change places, but not when one is only added", () => {
    const test = (name: string) => ({ name, points: ["A point."] });
    const withTests = (...names: string[]) => ({
      ...live,
      tests_box: { title: "The tests", tests: names.map(test), sources: live.sources },
    });
    const list = { label: "Box of historical tests", added: [], removed: [], changed: [] };
    expect(listLabels(withTests("A", "B"), withTests("B", "A"))).toEqual([
      { ...list, changed: ["The order of the tests or tables"] },
    ]);
    expect(listLabels(withTests("A", "B"), withTests("C", "A", "B"))).toEqual([
      { ...list, added: ["C"] },
    ]);
  });
});
