import { describe, expect, it } from "vitest";
import { suggestQuestions } from "@/lib/suggest";

const all = [
  { slug: "does-god-exist", title: "Does God exist?", categoryName: "God’s existence" },
  {
    slug: "is-the-resurrection-historical",
    title: "Is the resurrection historical?",
    categoryName: "Jesus and the resurrection",
  },
  { slug: "is-the-bible-reliable", title: "Is the Bible reliable?", categoryName: "The Bible" },
  {
    slug: "can-we-trust-the-gospels",
    title: "Can we trust the Gospels?",
    categoryName: "The Bible",
  },
];

describe("suggestQuestions", () => {
  it("matches word prefixes, ignoring case and stop words", () => {
    expect(suggestQuestions("resur", all).map((s) => s.slug)).toEqual([
      "is-the-resurrection-historical",
    ]);
    expect(suggestQuestions("Is the BIB", all)[0]?.slug).toBe("is-the-bible-reliable");
  });

  it("ranks title matches above category-only matches", () => {
    expect(suggestQuestions("bible", all).map((s) => s.slug)).toEqual([
      "is-the-bible-reliable",
      "can-we-trust-the-gospels",
    ]);
  });

  it("needs every typed word to match", () => {
    expect(suggestQuestions("bible dinosaurs", all)).toEqual([]);
  });

  it("returns nothing for one letter or an empty box", () => {
    expect(suggestQuestions("", all)).toEqual([]);
    expect(suggestQuestions("g", all)).toEqual([]);
  });
});
