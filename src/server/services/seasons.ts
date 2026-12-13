import "server-only";
import {
  getSeason,
  MIN_SEASON_QUESTIONS,
  pickSeason,
  SEASONS,
  type SeasonSlug,
} from "@/content/seasons";
import { listPublishedQuestions } from "./questions";

/** One season with its questions, or null if it doesn't exist or has too few to show. */
export async function getSeasonBySlug(slug: string) {
  const season = getSeason(slug);
  if (!season) return null;
  // Featured questions first, in their own order; the rest keep the usual order.
  const rank = (slug: string) => season.featured.indexOf(slug) + 1 || Infinity;
  const questions = (await listPublishedQuestions({ season: season.slug })).toSorted((a, b) =>
    rank(a.slug) === rank(b.slug) ? 0 : rank(a.slug) - rank(b.slug),
  );
  return questions.length < MIN_SEASON_QUESTIONS ? null : { season, questions };
}

export type SeasonData = NonNullable<Awaited<ReturnType<typeof getSeasonBySlug>>>;

/** The season to show on the home page right now, or null. See "Seasons" in docs/DEVELOPMENT.md. */
export async function getCurrentSeason(now = new Date()) {
  const season = pickSeason(process.env.SEASON, now);
  return season && getSeasonBySlug(season.slug);
}

/** Seasons that have their own page, all year round. */
export async function listSeasonSlugs(): Promise<SeasonSlug[]> {
  const pages = await Promise.all(SEASONS.map((s) => getSeasonBySlug(s.slug)));
  return pages.filter((p) => p !== null).map((p) => p.season.slug);
}
