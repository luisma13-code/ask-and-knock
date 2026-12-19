/**
 * npm run content:import [-- --write]
 *
 * Compares the questions, passages and finds in /content with the database and
 * lists what differs. With --write it copies the files in, all or nothing.
 * It never deletes: an entry that is only in the database is reported and kept.
 *
 * Needs SUPABASE_URL and SUPABASE_SECRET_KEY, the owner's key, in
 * .env.database.local (see "The database" in docs/DEVELOPMENT.md).
 */
import { isDeepStrictEqual } from "node:util";
import { config } from "dotenv";
import { checkContent } from "../src/content/check";
import { getVerseText } from "../src/server/content/bible";
import {
  readBooks,
  readEvidence,
  readPassages,
  readPublishers,
  readQuestions,
} from "../src/server/content/files";

config({ path: ".env.database.local", quiet: true });

const write = process.argv.includes("--write");
const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
if (!url || !key) {
  throw new Error("SUPABASE_URL or SUPABASE_SECRET_KEY is not set (see docs/DEVELOPMENT.md).");
}
const { hostname } = new URL(url);

type Row = { kind: string; slug: string; data: unknown };

/** One request to the content table; throws with the database's own message if it's refused. */
async function table(query: string, init: RequestInit = {}) {
  const res = await fetch(`${url}/rest/v1/content_entry?${query}`, {
    ...init,
    headers: { apikey: key!, "Content-Type": "application/json", ...init.headers },
  });
  if (!res.ok) throw new Error(`The database answered ${res.status}: ${await res.text()}`);
  return res;
}

const questions = readQuestions();
const passages = readPassages();
const evidence = readEvidence();
const { errors } = checkContent(
  { questions, passages, books: readBooks(), evidence },
  getVerseText,
  readPublishers(),
);
if (errors.length > 0) throw new Error(`Fix the content files first:\n${errors.join("\n")}`);

const files = [
  ...questions.map((data) => ({ kind: "question", data })),
  ...passages.map((data) => ({ kind: "passage", data })),
  ...evidence.map((data) => ({ kind: "evidence", data })),
];
const id = (kind: string, slug: string) => `${kind}/${slug}`;

async function main() {
  const rows: Row[] = await (await table("select=kind,slug,data")).json();
  const inDatabase = new Map(rows.map((r) => [id(r.kind, r.slug), r.data]));

  // JSON has no "undefined", so compare what would actually be stored.
  const changed = files.filter(
    (f) =>
      !isDeepStrictEqual(
        JSON.parse(JSON.stringify(f.data)),
        inDatabase.get(id(f.kind, f.data.slug)),
      ),
  );
  const fileIds = new Set(files.map((f) => id(f.kind, f.data.slug)));

  for (const f of changed) {
    const key = id(f.kind, f.data.slug);
    console.log(`${inDatabase.has(key) ? "differs" : "missing"}: ${key}`);
  }
  for (const key of inDatabase.keys()) {
    if (!fileIds.has(key)) console.log(`only in the database: ${key}`);
  }

  if (write && changed.length > 0) {
    // One request is one transaction, so either every row is saved or none is.
    const now = new Date().toISOString();
    await table("on_conflict=kind,slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(
        changed.map((f) => ({ kind: f.kind, slug: f.data.slug, data: f.data, updated_at: now })),
      ),
    });
  }
  console.log(
    `\n${files.length} entries in the files, ${rows.length} in the database on ${hostname}. ` +
      (changed.length === 0
        ? "Every file matches."
        : write
          ? `Copied ${changed.length}.`
          : `${changed.length} to copy. Run again with -- --write to copy them.`),
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
