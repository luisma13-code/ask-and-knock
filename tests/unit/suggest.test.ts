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

describe("suggestReference", () => {
  const load = async () => {
    const { BIBLE_BOOKS } = await import("@/content/bible-books");
    const { findBook } = await import("@/lib/bible-reference");
    const counts = (await import("@/content/verse-counts.json")).default;
    const { suggestReference } = await import("@/lib/suggest");
    return (q: string) => suggestReference(q, BIBLE_BOOKS, findBook, counts);
  };

  it("goes from books to chapters to verses", async () => {
    const suggest = await load();
    expect(suggest("rom")[0]).toMatchObject({
      kind: "book",
      value: "Romans ",
      hint: "16 chapters",
    });
    expect(
      suggest("John ")
        .map((s) => s.label)
        .slice(0, 3),
    ).toEqual(["John 1", "John 2", "John 3"]);
    expect(suggest("John 1").map((s) => s.label)).toEqual([
      "John 1",
      "John 10",
      "John 11",
      "John 12",
      "John 13",
      "John 14",
      "John 15",
      "John 16",
    ]);
    expect(suggest("John 3")[0]).toMatchObject({
      kind: "chapter",
      value: "John 3:",
      hint: "36 verses",
    });
    expect(
      suggest("jn 3:1")
        .map((s) => s.value)
        .slice(0, 3),
    ).toEqual(["John 3:1", "John 3:10", "John 3:11"]);
    expect(suggest("John 3:3").map((s) => s.value)).toEqual([
      "John 3:3",
      "John 3:30",
      "John 3:31",
      "John 3:32",
      "John 3:33",
      "John 3:34",
      "John 3:35",
      "John 3:36",
    ]);
  });

  it("stops at chapters and verses that don't exist", async () => {
    const suggest = await load();
    expect(suggest("Jude 2")).toEqual([]);
    expect(suggest("John 3:40")).toEqual([]);
  });
});
