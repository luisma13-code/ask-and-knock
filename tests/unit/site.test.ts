import { describe, expect, it } from "vitest";
import { shareDescription, SITE, STANDARD_VERSE, THEME_VERSE } from "@/lib/site";
import { switchTheme } from "@/lib/theme";
import { getVerseText } from "@/server/content/bible";

describe("theme verse", () => {
  it("is the exact BSB text", () => {
    expect(THEME_VERSE.text).toBe(getVerseText("matthew", 7, 7));
    expect(STANDARD_VERSE.text).toBe(getVerseText("john", 17, 17));
  });
});

describe("switchTheme", () => {
  it("switches away from the system setting and saves the choice", () => {
    expect(switchTheme(null, "light")).toEqual({ saved: "dark" });
    expect(switchTheme(null, "dark")).toEqual({ saved: "light" });
  });

  it("goes back to following the system when switched back", () => {
    expect(switchTheme("dark", "light")).toEqual({ saved: null });
    expect(switchTheme("light", "dark")).toEqual({ saved: null });
  });

  it("handles the system changing after a choice was saved", () => {
    expect(switchTheme("dark", "dark")).toEqual({ saved: "light" });
  });
});

describe("site address", () => {
  it("uses the .com domain", () => {
    expect(SITE.url).toBe("https://askandknock.com");
  });
});

describe("shareDescription", () => {
  it("keeps short text as it is", () => {
    expect(shareDescription("  A short   answer. ")).toBe("A short answer.");
  });

  it("cuts long text at a word and adds an ellipsis", () => {
    const text = "word ".repeat(60);
    const out = shareDescription(text);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("word…")).toBe(true);
  });
});
