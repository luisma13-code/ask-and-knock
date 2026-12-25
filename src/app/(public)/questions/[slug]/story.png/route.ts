import { getSeason } from "@/content/seasons";
import { storyImage } from "@/lib/story-image";
import { getPublishedQuestionBySlug } from "@/server/services/questions";

/** The question as a tall picture for stories, e.g. /questions/does-god-exist/story.png. Drawn when asked for. */
export async function GET(_request: Request, ctx: RouteContext<"/questions/[slug]/story.png">) {
  const q = await getPublishedQuestionBySlug((await ctx.params).slug);
  if (!q) return new Response("Not found", { status: 404 });
  // A main season's questions carry its drawing. A light holiday's don't, because they are
  // shared all year.
  const season = q.seasons.map(getSeason).find((s) => s?.display === "full");
  return storyImage({ heading: q.title, season: season?.slug });
}
