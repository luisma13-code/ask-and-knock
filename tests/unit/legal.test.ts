import { describe, expect, it } from "vitest";
import { GIVING_NOTICE, NO_ENDORSEMENT, POLICIES_UPDATED, showsCrisisLine } from "@/lib/legal";
import { listPublishedQuestions } from "@/server/services/questions";

describe("legal wording", () => {
  it("never lets gifts sound tax-deductible", () => {
    expect(GIVING_NOTICE).toMatch(/not tax-deductible/);
    expect(GIVING_NOTICE).toMatch(/not a church or a registered charity/);
    expect(GIVING_NOTICE).toMatch(/hosting and upkeep/);
    expect(GIVING_NOTICE).not.toMatch(/Luis/);
  });

  it("says linked ministries don't endorse the site", () => {
    expect(NO_ENDORSEMENT).toMatch(/doesn’t mean they endorse this site/);
  });

  it("has a real date for the policies", () => {
    expect(POLICIES_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("crisis line", () => {
  it("shows on the suffering answers and not elsewhere", () => {
    expect(showsCrisisLine({ slug: "where-is-god-when-i-am-suffering" })).toBe(true);
    expect(showsCrisisLine({ slug: "does-god-exist" })).toBe(false);
    expect(showsCrisisLine({ slug: "a-new-answer", show_crisis_line: true })).toBe(true);
  });

  it("only names questions that exist", async () => {
    const slugs = new Set((await listPublishedQuestions()).map((q) => q.slug));
    expect(slugs.has("where-is-god-when-i-am-suffering")).toBe(true);
    expect(slugs.has("why-does-god-allow-suffering-and-evil")).toBe(true);
  });
});

describe("giving link", () => {
  it("goes to the site's Ko-fi page", async () => {
    const { SITE } = await import("@/lib/site");
    expect(SITE.giving).toBe("https://ko-fi.com/askandknock");
  });
});
