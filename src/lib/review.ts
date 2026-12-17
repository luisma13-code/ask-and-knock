/**
 * Review wording, kept in one place so every page says the same thing.
 * Pure module: unit tested in tests/unit/review.test.ts.
 */

/** Site-wide notice (home page and footer). Says nothing about review. */
export const SITE_NOTICE =
  "Answers are written as short summaries that point you to trusted ministries’ original articles, videos and books. Please read the linked sources and test everything against Scripture.";

/**
 * The same notice with the minister-review story. Shown only with the demo flag
 * (`showSamplePages()` in src/lib/samples.ts).
 */
export const REVIEW_NOTICE =
  "Answers are written as short summaries that point you to trusted ministries’ original articles, videos and books. Ministerial review is coming soon. Until then, please read the linked sources and test everything against Scripture.";

/** How answers are checked today, on the About page. Must not suggest a person or minister reviewed them. */
export const CHECKED_LINE =
  "Every answer is checked against Scripture and the sources listed with it.";

export const NOT_REVIEWED = "Not yet reviewed by a minister.";

export type Review = {
  /** Name with title, e.g. "Rev. Jane Doe". */
  reviewer: string;
  organization: string | null;
  /** YYYY-MM-DD */
  date: string | null;
  /** Page about the reviewer. Their name links there when set. */
  href?: string;
  /** Demo only: adds a "Sample, not a real review" label. Content files can't set this. */
  sample?: boolean;
};

/** The review fields every content file carries (see `common` in src/content/schema.ts). */
type ReviewFields = {
  reviewed_by: string;
  reviewer_title?: string;
  reviewer_organization?: string;
  reviewed_at: string | null;
};

/** Returns null when nobody has reviewed the file yet. */
export function toReview(file: ReviewFields): Review | null {
  const name = file.reviewed_by.trim();
  if (!name) return null;
  return {
    reviewer: [file.reviewer_title?.trim(), name].filter(Boolean).join(" "),
    organization: file.reviewer_organization?.trim() || null,
    date: file.reviewed_at,
  };
}

/** "2026-12-11" → "December 11, 2026". UTC, so the day never shifts with the time zone. */
export function formatReviewDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
