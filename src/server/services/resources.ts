import "server-only";
import { and, eq, lt } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import { creator, organization, resource } from "@/server/db/schema";

/** A published, reachable resource with its creator and ministry for credits. */
export async function getPublishedResourceBySlug(slug: string) {
  const db = getDb();
  const [row] = await db
    .select({
      id: resource.id,
      title: resource.title,
      slug: resource.slug,
      url: resource.url,
      type: resource.type,
      summary: resource.summary,
      audience: resource.audience,
      tradition: resource.tradition,
      durationMinutes: resource.durationMinutes,
      creatorName: creator.name,
      organizationName: organization.name,
      organizationUrl: organization.websiteUrl,
    })
    .from(resource)
    .leftJoin(creator, eq(resource.creatorId, creator.id))
    .leftJoin(organization, eq(resource.organizationId, organization.id))
    .where(
      and(eq(resource.slug, slug), eq(resource.status, "published"), lt(resource.linkFailCount, 2)),
    )
    .limit(1);

  return row ?? null;
}
