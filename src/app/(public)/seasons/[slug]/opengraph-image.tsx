import { SHARE_IMAGE, shareImage } from "@/lib/share-image";
import { getSeasonBySlug, listSeasonSlugs } from "@/server/services/seasons";

/** A season page's share preview shows its headline. The short link, such as /christmas, gets it too. */
export const alt = "The season's headline, on the Ask & Knock share card";
export const size = SHARE_IMAGE.size;
export const contentType = SHARE_IMAGE.contentType;

export async function generateStaticParams() {
  return (await listSeasonSlugs()).map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const data = await getSeasonBySlug((await params).slug);
  return shareImage({
    heading: data?.season.heading ?? "Bring your hard questions. The door is open.",
  });
}
