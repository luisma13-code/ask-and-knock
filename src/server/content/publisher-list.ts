/**
 * The publishers the site may link to. They live in the database's `publisher`
 * table, where the owner changes them at /admin/sources. Without database
 * settings, as in CI or a fresh clone, they come from content/sources.yaml,
 * which the nightly backup keeps as a copy.
 *
 * Plain Node (no `server-only`), so scripts like content:check can use it too.
 */
import { publisherSchema, type Publisher } from "@/content/schema";
import { databaseConfig } from "./database-config";
import { readPublishers } from "./files";

/** The table's rows as JSON text, sorted by name. Throws if the database says no or has none. */
export async function fetchPublisherRows(
  { url, key }: { url: string; key: string },
  timeoutMs: number,
): Promise<string> {
  const res = await fetch(`${url}/rest/v1/publisher?select=data&order=name`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`The database answered ${res.status} for publishers.`);
  const rows = await res.text();
  // An empty list would turn away every source. Failing keeps the last good pages up.
  if (rows.trim() === "[]") throw new Error("The database has no publishers.");
  return rows;
}

/** Validated publishers from the rows `fetchPublisherRows` returns. */
export const parsePublisherRows = (rows: string): Publisher[] =>
  (JSON.parse(rows) as { data: unknown }[]).map((r) => publisherSchema.parse(r.data));

/** For scripts: the database's list when its settings are there, otherwise the file's. */
export async function loadPublishers(): Promise<Publisher[]> {
  const config = databaseConfig();
  if (!config) return readPublishers();
  return parsePublisherRows(await fetchPublisherRows(config, 30_000));
}
