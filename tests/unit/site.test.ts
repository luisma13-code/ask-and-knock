import { describe, expect, it } from "vitest";
import { THEME_VERSE } from "@/lib/site";
import { switchTheme } from "@/lib/theme";
import { getVerseText } from "@/server/content/bible";

describe("theme verse", () => {
  it("is the exact BSB text", () => {
    expect(THEME_VERSE.text).toBe(getVerseText("matthew", 7, 7));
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
