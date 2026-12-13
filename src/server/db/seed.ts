/**
 * v2 (parked): loads the /content files into the local database.
 * `npm run db:seed` (or `npm run db:reset`) with local Supabase running.
 *
 * v1 doesn't use the database. This script is the start of v2's import from
 * files into the database: it shows the content model maps onto the tables
 * without restructuring. Organizations and creators are derived from the
 * resource credits; an organization's website is the first link's origin
 * until v2 gives organizations their own files.
 */
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { CATEGORIES } from "../../content/categories";
import { plainAnswer } from "../../lib/answer-text";
import { slugify } from "../../lib/schemas";
import { readQuestions } from "../content/files";

config({ path: ".env.local", quiet: true });

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (see .env.example).");

// Refuse to seed anything that isn't a local database.
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
  throw new Error("Refusing to seed a non-local database.");
}

const sql = postgres(url, { max: 1 });
const db = drizzle(sql, { schema });

async function main() {
  console.log("Seeding local database...");

  await db.transaction(async (tx) => {
    // Clear in dependency order so the seed can be re-run.
    await tx.delete(schema.questionResource);
    await tx.delete(schema.outreachLog);
    await tx.delete(schema.resource);
    await tx.delete(schema.creator);
    await tx.delete(schema.organization);
    await tx.delete(schema.question);
    await tx.delete(schema.category);
    await tx.delete(schema.submission);

    const files = readQuestions();

    const categories = await tx
      .insert(schema.category)
      .values(CATEGORIES.map((c, i) => ({ name: c.name, slug: c.slug, sortOrder: i })))
      .returning();
    const categoryId = (slug: string) => categories.find((c) => c.slug === slug)!.id;

    const now = new Date();
    const questions = await tx
      .insert(schema.question)
      .values(
        files.map((q) => ({
          title: q.question,
          slug: q.slug,
          categoryId: categoryId(q.category),
          shortAnswer: plainAnswer(q.answer_summary),
          answerReviewedAt: q.reviewed_at ? new Date(q.reviewed_at) : null,
          status: q.status,
          publishedAt: q.status === "published" ? now : null,
        })),
      )
      .returning();
    const questionId = (slug: string) => questions.find((x) => x.slug === slug)!.id;

    // Resources can appear in several question files; keep the first copy.
    const allResources = files.flatMap((q) => q.resources);
    const uniqueResources = allResources.filter(
      (r, i) => allResources.findIndex((x) => x.slug === r.slug) === i,
    );

    const orgWebsite = new Map<string, string>();
    for (const r of allResources) {
      if (!orgWebsite.has(r.organization)) orgWebsite.set(r.organization, new URL(r.url).origin);
    }
    const orgs = await tx
      .insert(schema.organization)
      .values(
        [...orgWebsite].map(([name, websiteUrl]) => ({
          name,
          slug: slugify(name),
          websiteUrl,
          permissionStatus: "not_contacted" as const,
        })),
      )
      .returning();
    const orgId = (name: string) => orgs.find((o) => o.name === name)!.id;

    const creatorOrg = new Map<string, string>();
    for (const r of allResources) {
      if (r.creator && !creatorOrg.has(r.creator)) creatorOrg.set(r.creator, r.organization);
    }
    const creators = await tx
      .insert(schema.creator)
      .values(
        [...creatorOrg].map(([name, org]) => ({
          name,
          slug: slugify(name),
          organizationId: orgId(org),
        })),
      )
      .returning();
    const creatorId = (name: string | null) =>
      name ? creators.find((c) => c.name === name)!.id : null;

    const resources = await tx
      .insert(schema.resource)
      .values(
        uniqueResources.map((r) => ({
          slug: r.slug,
          title: r.title,
          url: r.url,
          type: r.type,
          summary: r.summary,
          audience: r.audience,
          durationMinutes: r.duration_minutes,
          creatorId: creatorId(r.creator),
          organizationId: orgId(r.organization),
          status: "published" as const,
          publishedAt: now,
        })),
      )
      .returning();
    const resourceId = (slug: string) => resources.find((r) => r.slug === slug)!.id;

    await tx.insert(schema.questionResource).values(
      files.flatMap((q) =>
        q.resources.map((r, rank) => ({
          questionId: questionId(q.slug),
          resourceId: resourceId(r.slug),
          role: r.role,
          rank,
        })),
      ),
    );

    console.log(
      `Seeded ${categories.length} categories, ${questions.length} questions, ${resources.length} resources.`,
    );
  });
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
