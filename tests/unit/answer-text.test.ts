import { describe, expect, it } from "vitest";
import { parseAnswer, plainAnswer } from "@/lib/answer-text";

describe("answer styling", () => {
  const styled = "Yes. **He rose**, as [Paul says](/passages/1-corinthians-15-1-11).";

  it("splits an answer into text, bold and links", () => {
    expect(parseAnswer(styled)).toEqual([
      { kind: "text", text: "Yes. " },
      { kind: "strong", text: "He rose" },
      { kind: "text", text: ", as " },
      { kind: "link", text: "Paul says", href: "/passages/1-corinthians-15-1-11" },
      { kind: "text", text: "." },
    ]);
  });

  it("removes the styling for search and previews", () => {
    expect(plainAnswer(styled)).toBe("Yes. He rose, as Paul says.");
  });

  it("never links to another site", () => {
    for (const href of ["https://example.org", "//example.org", "javascript:alert"]) {
      expect(parseAnswer(`[x](${href})`).some((p) => p.kind === "link")).toBe(false);
    }
  });
});
