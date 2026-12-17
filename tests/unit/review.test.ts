import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AboutPage from "@/app/(public)/about/page";
import { ContactForm } from "@/components/contact-form";
import { QuestionArticle } from "@/components/question-article";
import { ReviewStatus } from "@/components/review-status";
import { CHECKED_LINE, NOT_REVIEWED, toReview } from "@/lib/review";
import { getPublishedQuestionBySlug } from "@/server/services/questions";

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const plain = (markup: string) => markup.replace(/<[^>]+>/g, "");

const text = (file: Parameters<typeof toReview>[0]) =>
  plain(html(createElement(ReviewStatus, { review: toReview(file) })));

/**
 * Wording that belongs to the minister story and must stay hidden without the demo
 * flag. ("The team reviews each change" on About is about code changes, so it's allowed.)
 */
const REVIEW_WORDING = /minister\b|reviewed|ministerial|review (answers|or edit)/i;

async function questionPage() {
  const q = await getPublishedQuestionBySlug("why-did-jesus-have-to-die");
  return html(createElement(QuestionArticle, { q: q! }));
}

const setDemo = (on: boolean) => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SHOW_SAMPLE_PAGES", on ? "true" : "");
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("review labels with the demo flag on", () => {
  beforeEach(() => setDemo(true));

  it("says an answer isn't reviewed when there is no reviewer", () => {
    expect(text({ reviewed_by: "", reviewed_at: null })).toBe(NOT_REVIEWED);
    expect(text({ reviewed_by: "  ", reviewed_at: null })).toBe(NOT_REVIEWED);
  });

  it("names the reviewer, their church or ministry, and the date", () => {
    expect(
      text({
        reviewed_by: "Jane Doe",
        reviewer_title: "Rev.",
        reviewer_organization: "Example Church",
        reviewed_at: "2026-12-11",
      }),
    ).toBe("Reviewed by Rev. Jane Doe, Example Church, on December 11, 2026.");
  });

  it("shows the label once per question, right under the title", async () => {
    const page = await questionPage();
    expect(page.split(NOT_REVIEWED)).toHaveLength(2);
    const afterTitle = page.slice(page.indexOf("</h1>"));
    expect(afterTitle.indexOf(NOT_REVIEWED)).toBeLessThan(afterTitle.indexOf("The short answer"));
  });

  it("explains ministerial review on the About page", () => {
    const page = plain(html(createElement(AboutPage)));
    expect(page).toContain("Ministerial review is coming soon");
    expect(page).toContain(CHECKED_LINE);
  });
});

describe("review labels with the demo flag off", () => {
  beforeEach(() => setDemo(false));

  it("shows no label at all", () => {
    expect(text({ reviewed_by: "", reviewed_at: null })).toBe("");
    expect(
      text({ reviewed_by: "Jane Doe", reviewer_organization: "Church", reviewed_at: "2026-12-11" }),
    ).toBe("");
  });

  it("shows no review wording on a question page", async () => {
    expect(plain(await questionPage())).not.toMatch(REVIEW_WORDING);
  });

  it("says answers are checked on the About page, without claiming a review", () => {
    const page = plain(html(createElement(AboutPage)));
    expect(page).toContain(CHECKED_LINE);
    // The invitation to ministers stays; it asks for help and claims no review.
    const invitation =
      /If you are a minister and would like to review or edit answers, we would love to hear from you\./;
    expect(page).toMatch(invitation);
    expect(page.replace(invitation, "")).not.toMatch(REVIEW_WORDING);
  });

  it("still lets ministers offer to help on the contact form", () => {
    const form = html(
      createElement(ContactForm, {
        action: async () => ({ status: "idle" as const }),
        defaultKind: "question",
        defaultMessage: "",
      }),
    );
    expect(plain(form)).toContain("Help review answers");
  });
});
