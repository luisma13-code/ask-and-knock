import { CATEGORIES } from "@/content/categories";
import { SHARE_IMAGE, shareImage } from "@/lib/share-image";
import { getTopic } from "@/server/services/topics";

/** Each topic's share preview shows the page's title. */
export const alt = "The topic, on the Ask & Knock share card";
export const size = SHARE_IMAGE.size;
export const contentType = SHARE_IMAGE.contentType;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const topic = await getTopic((await params).slug);
  return shareImage({
    heading: topic
      ? `${topic.name}: questions and answers`
      : "Bring your hard questions. The door is open.",
  });
}
