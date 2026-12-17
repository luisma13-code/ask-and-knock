import Link from "next/link";
import { formatReviewDate, NOT_REVIEWED, type Review } from "@/lib/review";
import { showSamplePages } from "@/lib/samples";

/**
 * Says who reviewed an answer, or that no minister has yet. Part of the minister
 * demo: renders nothing unless the sample pages are on (SHOW_SAMPLE_PAGES).
 * Used once per question, under its title.
 */
export function ReviewStatus({ review }: { review: Review | null }) {
  if (!showSamplePages()) return null;
  if (!review) {
    return (
      <span className="text-muted-foreground rounded-full border border-dashed px-2 py-0.5 text-xs">
        {NOT_REVIEWED}
      </span>
    );
  }
  return (
    <span className="text-muted-foreground text-xs">
      {review.sample && (
        <span className="bg-highlight-soft text-highlight-foreground mr-2 inline-block rounded-full border border-dashed px-2 py-0.5 font-semibold">
          Sample, not a real review
        </span>
      )}
      Reviewed by{" "}
      {review.href ? (
        <Link
          href={review.href}
          className="text-foreground font-medium underline underline-offset-4"
        >
          {review.reviewer}
        </Link>
      ) : (
        <span className="text-foreground font-medium">{review.reviewer}</span>
      )}
      {review.organization && `, ${review.organization}`}
      {review.date && (
        <>
          , on <time dateTime={review.date}>{formatReviewDate(review.date)}</time>
        </>
      )}
      .
    </span>
  );
}
