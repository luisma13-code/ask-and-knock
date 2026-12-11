import { describe, expect, it } from "vitest";
import { BIBLE_BOOKS } from "@/content/bible-books";
import { parseReference, referenceHref } from "@/lib/bible-reference";
import { allChapters, getChapter, getVerseText } from "@/server/content/bible";

describe("parseReference", () => {
  const href = (s: string) => {
    const r = parseReference(s);
    return r ? referenceHref(r) : null;
  };

  it("understands common ways of writing a reference", () => {
    expect(href("John 3:16")).toBe("/bible/john/3#v16");
    expect(href("jn 3.16")).toBe("/bible/john/3#v16");
    expect(href("1 Cor 13:4-7")).toBe("/bible/1-corinthians/13#v4-7");
    expect(href("1john 4:8")).toBe("/bible/1-john/4#v8");
    expect(href("II Kings 2")).toBe("/bible/2-kings/2");
    expect(href("Psalm 23")).toBe("/bible/psalms/23");
    expect(href("Song of Songs 2:4")).toBe("/bible/song-of-solomon/2#v4");
    expect(href("Romans")).toBe("/bible/romans/1");
  });

  it("returns null for something that isn't a reference", () => {
    expect(parseReference("hello 3:16")).toBeNull();
    expect(parseReference("")).toBeNull();
  });

  it("knows a verse range", () => {
    expect(parseReference("1 Cor 13:4–7")).toMatchObject({ chapter: 13, verse: 4, verseEnd: 7 });
  });
});

describe("BSB data", () => {
  it("has all 66 books and 1,189 chapters", () => {
    expect(BIBLE_BOOKS).toHaveLength(66);
    expect(allChapters()).toHaveLength(1189);
  });

  it("returns exact verse text", () => {
    expect(getVerseText("john", 8, 58)).toBe(
      "“Truly, truly, I tell you,” Jesus declared, “before Abraham was born, I am!”",
    );
    expect(getVerseText("john", 3, 99)).toBeNull();
  });

  it("links chapters across books", () => {
    expect(getChapter("genesis", 1)?.previous).toBeNull();
    expect(getChapter("malachi", 4)?.next?.book.slug).toBe("matthew");
    expect(getChapter("matthew", 1)?.previous).toMatchObject({ chapter: 4 });
    expect(getChapter("john", 22)).toBeNull();
  });
});

describe("verse hashes", () => {
  it("round-trips single verses and ranges", async () => {
    const { verseHash, parseVerseHash, referenceHref, parseReference } =
      await import("@/lib/bible-reference");
    expect(verseHash(16)).toBe("#v16");
    expect(verseHash(16, 18)).toBe("#v16-18");
    expect(verseHash(null)).toBe("");
    expect(parseVerseHash("#v16-18")).toEqual({ from: 16, to: 18 });
    expect(parseVerseHash("#v7")).toEqual({ from: 7, to: 7 });
    expect(parseVerseHash("#v9-3")).toBeNull();
    expect(parseVerseHash("#top")).toBeNull();
    expect(referenceHref(parseReference("John 3:16–18")!)).toBe("/bible/john/3#v16-18");
  });
});
