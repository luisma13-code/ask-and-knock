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

describe("suggestBooks", () => {
  it("suggests books by name prefix, then numbered books", async () => {
    const { BIBLE_BOOKS } = await import("@/content/bible-books");
    const { suggestBooks } = await import("@/lib/suggest");
    expect(suggestBooks("jo", BIBLE_BOOKS, 10).map((b) => b.name)).toEqual([
      "Joshua",
      "Job",
      "Joel",
      "Jonah",
      "John",
      "1 John",
      "2 John",
      "3 John",
    ]);
    expect(suggestBooks("1 jo", BIBLE_BOOKS).map((b) => b.name)).toEqual(["1 John"]);
    expect(suggestBooks("song of s", BIBLE_BOOKS).map((b) => b.name)).toEqual(["Song of Solomon"]);
  });

  it("stops suggesting once a chapter is typed or the name is complete", async () => {
    const { BIBLE_BOOKS } = await import("@/content/bible-books");
    const { suggestBooks } = await import("@/lib/suggest");
    expect(suggestBooks("John 3", BIBLE_BOOKS)).toEqual([]);
    expect(suggestBooks("john", BIBLE_BOOKS).map((b) => b.name)).toEqual([
      "1 John",
      "2 John",
      "3 John",
    ]);
    expect(suggestBooks("", BIBLE_BOOKS)).toEqual([]);
  });
});
