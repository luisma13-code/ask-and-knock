import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionArticle } from "@/components/question-article";
import { requireSamplePages } from "@/lib/samples";
import { getPublishedQuestionBySlug } from "@/server/services/questions";
import { SAMPLE_MINISTER } from "../sample-minister";

export const metadata: Metadata = {
  title: "Sample reviewed answer",
  alternates: { canonical: "/samples/reviewed-answer" },
};

/**
 * Shows a real answer as it will look after review. The review is added here,
 * not in the content file, so the real question page stays "Not yet reviewed".
 */
export default async function SampleReviewedAnswerPage() {
  requireSamplePages();
  const q = await getPublishedQuestionBySlug("why-did-jesus-have-to-die");
  if (!q) notFound();

  return (
    <QuestionArticle
      q={{
        ...q,
        review: {
          reviewer: SAMPLE_MINISTER.name,
          organization: SAMPLE_MINISTER.organization,
          date: "2026-12-11",
          href: `/samples/ministers#${SAMPLE_MINISTER.id}`,
          sample: true,
        },
      }}
    />
  );
}
