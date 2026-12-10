import { describe, expect, it } from "vitest";
import { externalUrlSchema, slugify, slugSchema, suggestionInputSchema } from "@/lib/schemas";

describe("slugify", () => {
  it("turns a question title into a URL-safe slug", () => {
    expect(slugify("Is the Bible reliable?")).toBe("is-the-bible-reliable");
    expect(slugify("  Why does God allow suffering & evil? ")).toBe(
      "why-does-god-allow-suffering-evil",
    );
    expect(slugify("Crédo")).toBe("credo");
  });

  it("produces slugs that pass slugSchema", () => {
    expect(slugSchema.safeParse(slugify("Do science and faith conflict?")).success).toBe(true);
  });
});

describe("externalUrlSchema", () => {
  it("accepts http and https links", () => {
    expect(externalUrlSchema.safeParse("https://example.org/a").success).toBe(true);
  });

  it("rejects other protocols", () => {
    expect(externalUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(externalUrlSchema.safeParse("ftp://example.org").success).toBe(false);
  });
});

describe("suggestionInputSchema", () => {
  it("rejects notes that are too long", () => {
    const result = suggestionInputSchema.safeParse({
      url: "https://example.org",
      note: "x".repeat(1001),
    });
    expect(result.success).toBe(false);
  });
});
