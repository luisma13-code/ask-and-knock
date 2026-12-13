import { describe, expect, it } from "vitest";
import { getTextNote } from "@/content/text-notes";

describe("getTextNote", () => {
  it("marks the two longer disputed passages at their first verse", () => {
    expect(getTextNote("mark", 16, 9)).toContain("Mark 16:9–20");
    expect(getTextNote("john", 7, 53)).toContain("John 7:53–8:11");
    expect(getTextNote("john", 8, 1)).toContain("John 7:53–8:11");
  });

  it("is empty everywhere else", () => {
    expect(getTextNote("mark", 16, 8)).toBeNull();
    expect(getTextNote("john", 3, 16)).toBeNull();
  });
});
