import { storyImage } from "@/lib/story-image";
import { getSeasonBySlug } from "@/server/services/seasons";

/** A season's heading as a tall picture for stories, e.g. /seasons/christmas/story.png. Drawn when asked for. */
export async function GET(_request: Request, ctx: RouteContext<"/seasons/[slug]/story.png">) {
  const data = await getSeasonBySlug((await ctx.params).slug);
  if (!data) return new Response("Not found", { status: 404 });
  const { season } = data;
  return storyImage({
    kicker: `${season.name} questions`,
    heading: season.heading,
    season: season.slug,
  });
}
