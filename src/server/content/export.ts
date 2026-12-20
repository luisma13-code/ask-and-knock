/** Copies published content from the database to YAML files (scripts/content-export.ts). */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import { evidenceSchema, passageSchema, questionSchema } from "@/content/schema";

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

/** Replaces the three content folders in `folder`, so an unpublished entry leaves the backup too. */
export function writeBackup(folder: string, rows: Row[]) {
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
