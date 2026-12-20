import "server-only";
import type { EvidenceFile } from "@/content/schema";
import { isMuseum } from "@/content/publishers";
import { toReview } from "@/lib/review";
import { content } from "@/server/content/source";
import { readPublishers } from "@/server/content/files";

/** The finds a question or passage lists, in that order. Drafts are left out unless passed in. */
export async function getEvidence(slugs: string[] = [], drafts: EvidenceFile[] = []) {
  if (slugs.length === 0) return [];
  const all = new Map([...(await content.listEvidence()), ...drafts].map((e) => [e.slug, e]));
  const publishers = readPublishers();
  return slugs
    .map((slug) => all.get(slug))
    .filter((e): e is EvidenceFile => e !== undefined)
    .map((e) => ({
      slug: e.slug,
      name: e.name,
      kind: e.kind,
      date: e.date,
      found: e.found ?? null,
      shows: e.shows,
      doesNotShow: e.does_not_show,
      sources: e.sources.map((s) => ({ ...s, museum: isMuseum(s.url, publishers) })),
      review: toReview(e),
    }));
}

export type EvidenceCardData = Awaited<ReturnType<typeof getEvidence>>[number];
