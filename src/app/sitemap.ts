import type { MetadataRoute } from "next";
import { BIBLE_BOOKS } from "@/content/bible-books";
import { SITE } from "@/lib/site";
import { listPublishedPassageSlugs } from "@/server/services/passages";
import { getPublishedQuestionBySlug, listPublishedQuestions } from "@/server/services/questions";
import { listSeasonSlugs } from "@/server/services/seasons";

/**
 * /sitemap.xml, so search engines find every question. Built from the content
 * files at build time. Sample pages, search results and single Bible chapters are
 * left out: the first two shouldn't be indexed, and chapters are reached from
 * the book pages.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${SITE.url}${path}`;

  const pages: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/questions"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: url("/standard"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/bible"), changeFrequency: "yearly", priority: 0.5 },
    { url: url("/contact"), changeFrequency: "yearly", priority: 0.3 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/terms"), changeFrequency: "yearly", priority: 0.2 },
  ];

  const questions = await Promise.all(
    (await listPublishedQuestions()).map((q) => getPublishedQuestionBySlug(q.slug)),
  );
  for (const q of questions) {
    if (!q) continue;
    pages.push({
      url: url(`/questions/${q.slug}`),
      lastModified: q.updatedAt ?? undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const slug of await listSeasonSlugs()) {
    pages.push({ url: url(`/seasons/${slug}`), changeFrequency: "monthly", priority: 0.7 });
  }
  for (const slug of await listPublishedPassageSlugs()) {
    pages.push({ url: url(`/passages/${slug}`), changeFrequency: "yearly", priority: 0.4 });
  }
  for (const book of BIBLE_BOOKS) {
    pages.push({ url: url(`/bible/${book.slug}`), changeFrequency: "yearly", priority: 0.3 });
  }
  return pages;
}
