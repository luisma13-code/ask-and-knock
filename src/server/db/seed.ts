/**
 * Local development seed: `npm run db:seed` (or `npm run db:reset`).
 *
 * IMPORTANT: everything here is PLACEHOLDER data for building the site.
 * - Short answers are stubs; the editor writes the real ones in their own words.
 * - Sample resources point at example.org, not at real ministries.
 * Real content is curated through the admin screen in milestone M6.
 */
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { slugify } from "../../lib/schemas";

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
          shortAnswer: PLACEHOLDER_ANSWER,
          status: "published" as const,
          publishedAt: now,
        })),
      )
      .returning();

    const [org] = await tx
      .insert(schema.organization)
      .values({
        name: "Example Ministry",
        slug: "example-ministry",
        websiteUrl: "https://example.org",
      })
      .returning();

    const [person] = await tx
      .insert(schema.creator)
      .values({ name: "Sample Author", slug: "sample-author", organizationId: org.id })
      .returning();

    const resources = await tx
      .insert(schema.resource)
      .values(
        [
          {
            title: "Sample article: an introduction",
            slug: "sample-article-introduction",
            url: "https://example.org/articles/introduction",
            type: "article" as const,
            summary: "[Placeholder] A 40 to 80 word summary written by the editor.",
            audience: "beginner" as const,
            tradition: "General",
            durationMinutes: 8,
          },
          {
            title: "Sample video: a longer talk",
            slug: "sample-video-longer-talk",
            url: "https://example.org/videos/longer-talk",
            type: "video" as const,
            summary: "[Placeholder] A 40 to 80 word summary written by the editor.",
            audience: "intermediate" as const,
            tradition: "General",
            durationMinutes: 45,
          },
          {
            title: "Sample book: a common objection",
            slug: "sample-book-common-objection",
            url: "https://example.org/books/common-objection",
            type: "book" as const,
            summary: "[Placeholder] A 40 to 80 word summary written by the editor.",
            audience: "advanced" as const,
            tradition: "General",
          },
        ].map((r) => ({
          ...r,
          creatorId: person.id,
          organizationId: org.id,
          status: "published" as const,
          publishedAt: now,
        })),
      )
      .returning();

    // Link the three samples to the first question, one per section.
    const first = questions[0];
    await tx.insert(schema.questionResource).values([
      { questionId: first.id, resourceId: resources[0].id, role: "start_here", rank: 0 },
      { questionId: first.id, resourceId: resources[1].id, role: "go_deeper", rank: 0 },
      { questionId: first.id, resourceId: resources[2].id, role: "objection", rank: 0 },
    ]);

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
