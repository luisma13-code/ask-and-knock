import { describe, expect, it } from "vitest";
import { opensAnotherPage } from "@/lib/page-loading";

describe("opensAnotherPage", () => {
  const here = "https://askandknock.com/bible/john/3?x=1#v16";
  it("is true for another page or another search", () => {
    expect(opensAnotherPage("/questions", here)).toBe(true);
    expect(opensAnotherPage("?x=2", here)).toBe(true);
  });
  it("is false for a spot on this page or another site", () => {
    expect(opensAnotherPage("#v17", here)).toBe(false);
    expect(opensAnotherPage("/bible/john/3?x=1", here)).toBe(false);
    expect(opensAnotherPage("https://www.bible.com/", here)).toBe(false);
  });
});
