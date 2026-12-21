/** Copies published content from the database to YAML files (scripts/content-export.ts). */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import { evidenceSchema, passageSchema, type Publisher, questionSchema } from "@/content/schema";
import { databaseConfig } from "./database-config";
import { fetchPublisherRows, parsePublisherRows } from "./publisher-list";

const FOLDERS = {
  question: { name: "questions", definition: "Question", schema: questionSchema },
  passage: { name: "passages", definition: "Passage", schema: passageSchema },
  evidence: { name: "evidence", definition: "Evidence", schema: evidenceSchema },
};
type Row = { kind: keyof typeof FOLDERS; slug: string; data: object };

/**
 * Every published row. Throws if any are missing: the database sends at most
 * 1,000 at a time, and a backup that quietly leaves some out is worse than none.
 */
export async function readPublished({ url, key }: { url: string; key: string }): Promise<Row[]> {
  const rows: Row[] = [];
  let total = Infinity;
  while (rows.length < total) {
    const res = await fetch(
      `${url}/rest/v1/content_entry?select=kind,slug,data&status=eq.published&order=kind,slug&offset=${rows.length}`,
      { headers: { apikey: key, Prefer: "count=exact" }, signal: AbortSignal.timeout(30_000) },
    );
    if (!res.ok) throw new Error(`The database answered ${res.status}: ${await res.text()}`);
    const page = (await res.json()) as Row[];
    total = Number(res.headers.get("content-range")?.split("/")[1]);
    if (page.length === 0 || !total) throw new Error("The database sent no entries, or no count.");
    rows.push(...page);
  }
  for (const kind of Object.keys(FOLDERS)) {
    if (!rows.some((r) => r.kind === kind)) throw new Error(`No published "${kind}" entries.`);
  }
  return rows;
}

/** Every publisher. Throws if the database can't send them, like readPublished. */
export async function readPublisherList(database: { url: string; key: string }) {
  return parsePublisherRows(await fetchPublisherRows(database, 30_000));
}

// The top of content/sources.yaml, which explains the fields.
const SOURCES_HEADER = `# yaml-language-server: $schema=_schema.yaml#/definitions/Sources
# The publishers Ask & Knock may link to, and what each one may be used for.
# The live list is in the database, where the owner changes it at /admin/sources.
# This file is a copy: the nightly backup writes it, and CI and fresh clones read it.
# The four-point standard and how to check a new source: docs/SOURCES.md.
#
# kind:
#   approved       affirms the standard; may support an answer and appear as a resource
#   reference      supports facts about history, manuscripts or word meanings, never a doctrine
#   museum         holds a find; may be cited on an evidence card for that object, nowhere else
#   other_view     appears only under "Other perspectives"
#   own_teaching   a group's own site, cited only to show what that group teaches
`;

/** The publisher list as content/sources.yaml, sorted by name like the database sends it. */
export function sourcesFile(publishers: Publisher[]) {
  return SOURCES_HEADER + stringify({ publishers }, { lineWidth: 100 });
}

/**
 * Replaces the three content folders in `folder`, so an unpublished entry leaves the backup too,
 * and writes the publisher list as content/sources.yaml.
 */
export function writeBackup(folder: string, rows: Row[], publishers: Publisher[]) {
  mkdirSync(join(folder, "content"), { recursive: true });
  writeFileSync(join(folder, "content", "sources.yaml"), sourcesFile(publishers));
  for (const [kind, { name, definition, schema }] of Object.entries(FOLDERS)) {
    const dir = join(folder, "content", name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    for (const row of rows.filter((r) => r.kind === kind)) {
      // The database doesn't keep the order of fields; the schema puts them back, so a
      // backup shows only real changes. An entry that fails the schema is saved as it is.
      const result = schema.safeParse(row.data);
      const yaml = stringify(result.success ? result.data : row.data, { lineWidth: 100 });
      writeFileSync(
        join(dir, `${row.slug}.yaml`),
        `# yaml-language-server: $schema=../_schema.yaml#/definitions/${definition}\n${yaml}`,
      );
    }
  }
}

/**
 * Where a build should copy the database into content/ first (scripts/content-snapshot.ts):
 * the database's settings, or why not. Only on Vercel, unless CONTENT_SNAPSHOT=1, so a
 * build on your computer or in CI never overwrites your files.
 */
export function snapshotTarget(
  env: Record<string, string | undefined>,
): { database: { url: string; key: string } } | { skipped: string } {
  if (!env.VERCEL && env.CONTENT_SNAPSHOT !== "1") return { skipped: "not on Vercel" };
  const database = databaseConfig(env);
  return database ? { database } : { skipped: "no database settings" };
}
