import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/server/db/client";

/**
 * Site search (milestone M5).
 *
 * Two passes in one query per table:
 * 1. Full-text search on the weighted `search` column (title = A, answer or
 *    summary = B) using `websearch_to_tsquery`, which understands quotes, OR
 *    and -minus like a search engine.
 * 2. Typo tolerance with pg_trgm `word_similarity`, so "ressurection" still
 *    finds "Is the resurrection historical?".
 * Full-text matches rank above fuzzy ones. Questions are shown before resources.
 */

export const MAX_QUERY_LENGTH = 100;

/** Below this word similarity (0–1) a fuzzy title match is ignored. */
const FUZZY_THRESHOLD = 0.4;

export type QuestionHit = {
  id: string;
  title: string;
  slug: string;
  shortAnswer: string;
  categoryName: string | null;
};

export type ResourceHit = {
  id: string;
  title: string;
  url: string;
  type: "article" | "video" | "podcast" | "book";
  summary: string;
  audience: "beginner" | "intermediate" | "advanced";
  durationMinutes: number | null;
  creatorName: string | null;
  organizationName: string | null;
};

export type SearchResults = { query: string; questions: QuestionHit[]; resources: ResourceHit[] };

/** Trims, collapses spaces and caps length. Returns "" for an empty query. */
export function normalizeQuery(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

export async function search(rawQuery: string): Promise<SearchResults> {
  const query = normalizeQuery(rawQuery);
  if (!query) return { query, questions: [], resources: [] };

  const db = getDb();

  // Values are passed as bound parameters by the sql`` template, never pasted in.
  const questions = await db.execute<QuestionHit>(sql`
    SELECT q.id, q.title, q.slug, q.short_answer AS "shortAnswer", c.name AS "categoryName"
    FROM question q
    LEFT JOIN category c ON c.id = q.category_id,
         websearch_to_tsquery('english', ${query}) tsq
    WHERE q.status = 'published'
      AND (q.search @@ tsq OR word_similarity(${query}, q.title) >= ${FUZZY_THRESHOLD})
    ORDER BY (q.search @@ tsq) DESC,
             ts_rank(q.search, tsq) DESC,
             word_similarity(${query}, q.title) DESC
    LIMIT 10
  `);

  const resources = await db.execute<ResourceHit>(sql`
    SELECT r.id, r.title, r.url, r.type, r.summary, r.audience,
           r.duration_minutes AS "durationMinutes",
           cr.name AS "creatorName", o.name AS "organizationName"
    FROM resource r
    LEFT JOIN creator cr ON cr.id = r.creator_id
    LEFT JOIN organization o ON o.id = r.organization_id,
         websearch_to_tsquery('english', ${query}) tsq
    WHERE r.status = 'published' AND r.link_fail_count < 2
      AND (r.search @@ tsq OR word_similarity(${query}, r.title) >= ${FUZZY_THRESHOLD})
    ORDER BY (r.search @@ tsq) DESC,
             ts_rank(r.search, tsq) DESC,
             word_similarity(${query}, r.title) DESC
    LIMIT 12
  `);

  return { query, questions: [...questions], resources: [...resources] };
}
