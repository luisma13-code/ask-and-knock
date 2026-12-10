import "server-only";
import { content } from "@/server/content/source";

/**
 * A published resource with its credits. Resources live inside question files
 * (one self-contained file per question), so the same resource can appear in
 * more than one file; the first match wins.
 */
export async function getPublishedResourceBySlug(slug: string) {
  for (const q of await content.listQuestions()) {
    const r = q.resources.find((x) => x.slug === slug);
    if (r) {
      return {
        id: r.slug,
        title: r.title,
        slug: r.slug,
        url: r.url,
        type: r.type,
        summary: r.summary,
        audience: r.audience,
        tradition: r.tradition,
        durationMinutes: r.duration_minutes,
        creatorName: r.creator,
        organizationName: r.organization,
      };
    }
  }
  return null;
}
