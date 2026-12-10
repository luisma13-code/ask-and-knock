/**
 * Local development seed: `npm run db:seed` (or `npm run db:reset`).
 *
 * - Short answers are AI-assisted DRAFTS (seed-data.ts), shown as "not yet reviewed"
 *   until a reviewer approves them; the editor rewrites them in their own voice.
 * - Resources are real links to named ministries (seed-data.ts), found with
 *   AI-assisted search. They are drafts awaiting human review before launch (M6).
 */
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { slugify } from "../../lib/schemas";
import { DRAFT_SHORT_ANSWERS, SEED_CREATORS, SEED_ORGS, SEED_RESOURCES } from "./seed-data";

config({ path: ".env.local", quiet: true });

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (see .env.example).");

// Refuse to seed anything that isn't a local database.
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
  throw new Error("Refusing to seed a non-local database.");
}

const sql = postgres(url, { max: 1 });
const db = drizzle(sql, { schema });

const CATEGORIES = [
  "God",
  "Suffering and evil",
  "Jesus",
  "The Bible",
  "Science and faith",
  "Religions and morality",
] as const;

/** The 10 launch questions from the MVP brief, with their category. */
const QUESTIONS: Array<[string, (typeof CATEGORIES)[number]]> = [
  ["Does God exist?", "God"],
  ["Why does God allow suffering and evil?", "Suffering and evil"],
  ["Did Jesus really exist?", "Jesus"],
  ["Is the resurrection historical?", "Jesus"],
  ["Is Jesus really God?", "Jesus"],
  ["Is the Bible reliable?", "The Bible"],
  ["Can we trust the Gospels?", "The Bible"],
  ["Do science and faith conflict?", "Science and faith"],
  ["Do all religions lead to the same God?", "Religions and morality"],
  ["Where does morality come from?", "Religions and morality"],
];

const PLACEHOLDER_ANSWER =
  "[Placeholder] The editor's short answer goes here, written in their own words and approved by a reviewer.";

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

    const categories = await tx
      .insert(schema.category)
      .values(CATEGORIES.map((name, i) => ({ name, slug: slugify(name), sortOrder: i })))
      .returning();
    const categoryId = (name: string) => categories.find((c) => c.name === name)!.id;

    const now = new Date();
    const questions = await tx
      .insert(schema.question)
      .values(
        QUESTIONS.map(([title, cat]) => ({
          title,
          slug: slugify(title),
          categoryId: categoryId(cat),
          shortAnswer: DRAFT_SHORT_ANSWERS[slugify(title)] ?? PLACEHOLDER_ANSWER,
          answerReviewedAt: null,
          status: "published" as const,
          publishedAt: now,
        })),
      )
      .returning();

    // Real resources from named ministries (see seed-data.ts for caveats).
    const orgs = await tx
      .insert(schema.organization)
      .values(SEED_ORGS.map((o) => ({ ...o, permissionStatus: "not_contacted" as const })))
      .returning();
    const orgId = (slug: string) => orgs.find((o) => o.slug === slug)!.id;

    const creators = await tx
      .insert(schema.creator)
      .values(
        Object.entries(SEED_CREATORS).map(([name, org]) => ({
          name,
          slug: slugify(name),
          organizationId: orgId(org),
        })),
      )
      .returning();
    const creatorId = (name?: string) => (name ? creators.find((c) => c.name === name)!.id : null);

    const resources = await tx
      .insert(schema.resource)
      .values(
        SEED_RESOURCES.map((r) => ({
          slug: r.slug,
          title: r.title,
          url: r.url,
          type: r.type,
          summary: r.summary,
          audience: r.audience,
          tradition: r.tradition,
          durationMinutes: r.durationMinutes ?? null,
          creatorId: creatorId(r.creator),
          organizationId: orgId(r.org),
          status: "published" as const,
          publishedAt: now,
        })),
      )
      .returning();
    const resourceId = (slug: string) => resources.find((r) => r.slug === slug)!.id;
    const questionId = (slug: string) => {
      const q = questions.find((x) => x.slug === slug);
      if (!q) throw new Error(`Seed data links to unknown question "${slug}"`);
      return q.id;
    };

    await tx.insert(schema.questionResource).values(
      SEED_RESOURCES.flatMap((r) =>
        r.links.map((l) => ({
          questionId: questionId(l.question),
          resourceId: resourceId(r.slug),
          role: l.role,
          rank: l.rank ?? 0,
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
