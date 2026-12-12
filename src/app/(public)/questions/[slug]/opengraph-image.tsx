import { SHARE_IMAGE, shareImage } from "@/lib/share-image";
import { getPublishedQuestionBySlug, listPublishedQuestions } from "@/server/services/questions";

/** Each question's share preview shows the question itself. Built once per question at build time. */
export const alt = "The question, on the Ask & Knock share card";
export const size = SHARE_IMAGE.size;
export const contentType = SHARE_IMAGE.contentType;

export async function generateStaticParams() {
  return (await listPublishedQuestions()).map((q) => ({ slug: q.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const q = await getPublishedQuestionBySlug((await params).slug);
  return shareImage({
    kicker: q?.categoryName ?? "Hard questions about Christianity",
    heading: q?.title ?? "Bring your hard questions. The door is open.",
  });
}
