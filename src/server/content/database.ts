/**
 * Reads published content from the database (Supabase).
 *
 * It uses the public key on purpose: the table's row-level security then
 * guarantees that a draft can't reach a page, even if this code has a bug.
 * Only published rows come back, whatever we ask for.
 */
import { cacheLife, cacheTag } from "next/cache";
import type { z } from "zod";
import { evidenceSchema, passageSchema, type Publisher, questionSchema } from "@/content/schema";
import { databaseConfig } from "./database-config";
import { fetchPublisherRows, parsePublisherRows } from "./publisher-list";
import type { ContentSource } from "./source";

/** Every cached read carries this tag, so publishing can refresh them all at once. */
export const CONTENT_TAG = "content";

// A build can wait; a visitor who is searching shouldn't (then search uses the files).
const timeoutMs = () => (process.env.NEXT_PHASE === "phase-production-build" ? 10_000 : 3_000);

export const ENTRY_SCHEMAS = {
  question: questionSchema,
  passage: passageSchema,
  evidence: evidenceSchema,
};
export type EntryKind = keyof typeof ENTRY_SCHEMAS;
type Entry<K extends EntryKind> = z.infer<(typeof ENTRY_SCHEMAS)[K]>;

/**
 * One kind's published rows, as JSON text. Next.js keeps the result, so pages
 * don't wait for the database. Text rather than objects, so `entries` can tell
 * cheaply whether anything changed.
 */
async function fetchRows(kind: EntryKind): Promise<string> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG);

  const config = databaseConfig();
  if (!config) throw new Error("The database settings are missing.");
  const res = await fetch(
    `${config.url}/rest/v1/content_entry?select=data&kind=eq.${kind}&status=eq.published&order=slug`,
    {
      headers: { apikey: config.key },
      signal: AbortSignal.timeout(timeoutMs()),
      // "use cache" above does the caching. Without this, Next.js also saves the response
      // between builds, and a redeploy could publish the content from the build before.
      cache: "no-store",
    },
  );
  if (!res.ok) throw new Error(`The database answered ${res.status} for "${kind}" entries.`);
  const rows = await res.text();
  // An empty answer means something is wrong. Failing keeps the last good pages up.
  if (rows.trim() === "[]") throw new Error(`The database has no published "${kind}" entries.`);
  return rows;
}

const parsed = new Map<EntryKind, { rows: string; entries: unknown[] }>();

/** Validated entries. The same array comes back until the content changes (search relies on it). */
async function entries<K extends EntryKind>(kind: K): Promise<Entry<K>[]> {
  const rows = await fetchRows(kind);
  let hit = parsed.get(kind);
  if (hit?.rows !== rows) {
    const list = (JSON.parse(rows) as { data: unknown }[]).map((r) =>
      ENTRY_SCHEMAS[kind].parse(r.data),
    );
    hit = { rows, entries: list.toSorted(byFileName) };
    parsed.set(kind, hit);
  }
  return hit.entries as Entry<K>[];
}

/** The order the files are read in, so lists look the same from either source. */
function byFileName(a: { slug: string }, b: { slug: string }) {
  return `${a.slug}.yaml` < `${b.slug}.yaml` ? -1 : 1;
}

export const databaseContentSource: ContentSource = {
  listQuestions: () => entries("question"),
  getQuestion: async (slug) => (await entries("question")).find((q) => q.slug === slug) ?? null,
  listPassages: () => entries("passage"),
  getPassage: async (slug) => (await entries("passage")).find((p) => p.slug === slug) ?? null,
  listEvidence: () => entries("evidence"),
};

/** The publishers' rows, kept like the entries and refreshed with them. */
async function fetchPublishers(): Promise<string> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG);

  const config = databaseConfig();
  if (!config) throw new Error("The database settings are missing.");
  return fetchPublisherRows(config, timeoutMs());
}

let parsedPublishers: { rows: string; list: Publisher[] } | null = null;

/** Every publisher, validated. The same array comes back until the list changes. */
export async function listDatabasePublishers(): Promise<Publisher[]> {
  const rows = await fetchPublishers();
  if (parsedPublishers?.rows !== rows) parsedPublishers = { rows, list: parsePublisherRows(rows) };
  return parsedPublishers.list;
}
