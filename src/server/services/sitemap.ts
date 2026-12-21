import "server-only";
import { CATEGORIES } from "@/content/categories";
import { MIN_SEASON_QUESTIONS, SEASONS } from "@/content/seasons";
import { listSitemapContent } from "@/server/content/source";

/** What /sitemap.xml lists. Works from the content files if the database is down. */
export async function getSitemapEntries() {
  const { questions, passages } = await listSitemapContent();
  const inSeason = (slug: string) =>
    questions.filter((q) => q.seasons?.some((s) => s === slug)).length;
  return {
    questions: questions.map((q) => ({ slug: q.slug, updatedAt: q.updated_at })),
    // The same rule as the season pages: too few questions, no page.
    seasons: SEASONS.map((s) => s.slug).filter((s) => inSeason(s) >= MIN_SEASON_QUESTIONS),
    passages: passages.map((p) => p.slug),
    // Like the topic pages themselves: a topic without questions has no page.
    topics: CATEGORIES.map((c) => c.slug).filter((t) => questions.some((q) => q.category === t)),
  };
}
