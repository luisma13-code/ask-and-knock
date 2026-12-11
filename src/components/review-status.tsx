import { formatReviewDate, NOT_REVIEWED, type Review } from "@/lib/review";

/** Says who reviewed an answer or set of notes, or that no minister has yet. */
export function ReviewStatus({ review }: { review: Review | null }) {
  if (!review) {
    return (
      <span className="text-muted-foreground rounded-full border border-dashed px-2 py-0.5 text-xs">
        {NOT_REVIEWED}
      </span>
    );
  }
  return (
    <span className="text-muted-foreground text-xs">
      {/* The reviewer's name is its own element so it can become a link to their bio later. */}
      Reviewed by <span className="text-foreground font-medium">{review.reviewer}</span>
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
