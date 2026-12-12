import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { ReviewStatus } from "@/components/review-status";
import { toReview } from "@/lib/review";

const text = (file: Parameters<typeof toReview>[0]) =>
  renderToStaticMarkup(createElement(ReviewStatus, { review: toReview(file) })).replace(
    /<[^>]+>/g,
    "",
  );

describe("review status", () => {
  it("says an answer isn't reviewed when there is no reviewer", () => {
    expect(text({ reviewed_by: "", reviewed_at: null })).toBe("Not yet reviewed by a minister.");
    expect(text({ reviewed_by: "  ", reviewed_at: null })).toBe("Not yet reviewed by a minister.");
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
});
