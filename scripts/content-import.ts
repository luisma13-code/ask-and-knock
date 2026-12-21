/**
 * npm run content:import [-- --write [--overwrite=slug,slug] [--restore]]
 *
 * Compares the questions, passages and finds in /content with the database and
 * lists what differs. With --write it adds the missing entries, all or nothing.
 * Entries that differ are left alone unless --overwrite names them, because the
 * database usually holds the newer text: the owner edits it on the private page. It never deletes: an entry that is only in the database is reported and kept.
 *
 * Publishers in content/sources.yaml are compared the same way: missing ones are
 * added, and ones that differ are only listed, since the owner changes them at
 * /admin/sources.
 *
 * With --restore, problems in the files are listed instead of stopping it. Only
 * for putting back a backup.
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
const restore = process.argv.includes("--restore");
const named = process.argv.find((a) => a.startsWith("--overwrite"));
const overwrite = new Set(named?.split("=")[1]?.split(",").filter(Boolean));
if (named && overwrite.size === 0) {
  throw new Error("Name the entries to replace, for example --overwrite=does-god-exist");
}
const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
if (!url || !key) {
  throw new Error("SUPABASE_URL or SUPABASE_SECRET_KEY is not set (see docs/DEVELOPMENT.md).");
}
const { hostname } = new URL(url);

type Row = { kind: string; slug: string; data: unknown };

/** One request to a table; throws with the database's own message if it's refused. */
async function table(query: string, init: RequestInit = {}, name = "content_entry") {
  const res = await fetch(`${url}/rest/v1/${name}?${query}`, {
    ...init,
    headers: { apikey: key!, "Content-Type": "application/json", ...init.headers },
  });
  if (!res.ok) throw new Error(`The database answered ${res.status}: ${await res.text()}`);
  return res;
}

const questions = readQuestions();
const passages = readPassages();
const evidence = readEvidence();
const publishers = readPublishers();
const { errors } = checkContent(
  { questions, passages, books: readBooks(), evidence },
  getVerseText,
  publishers,
);
if (errors.length > 0) {
  // A backup leaves out unpublished entries, so others may link to one that isn't there.
  if (!restore) throw new Error(`Fix the content files first:\n${errors.join("\n")}`);
  console.warn(`Restoring anyway. Fix these afterwards:\n${errors.join("\n")}\n`);
}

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

  const toCopy = changed.filter(
    (f) => overwrite.has(f.data.slug) || !inDatabase.has(id(f.kind, f.data.slug)),
  );
  const keptBack = changed.length - toCopy.length;

  if (write && toCopy.length > 0) {
    // One request is one transaction, so either every row is saved or none is.
    const now = new Date().toISOString();
    await table("on_conflict=kind,slug", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(
        toCopy.map((f) => ({ kind: f.kind, slug: f.data.slug, data: f.data, updated_at: now })),
      ),
    });
  }
  await importPublishers();
  console.log(
    `\n${files.length} entries in the files, ${rows.length} in the database on ${hostname}. ` +
      (changed.length === 0
        ? "Every file matches."
        : (write
            ? `Copied ${toCopy.length}.`
            : `${toCopy.length} to copy: run again with -- --write.`) +
          (keptBack > 0
            ? ` ${keptBack} differ and were left alone: name one with --overwrite=its-slug to replace the database's text.`
            : "")),
  );
}

/** Adds the publishers that are only in the file. Lists the ones that differ. */
async function importPublishers() {
  const rows: { name: string; data: unknown }[] = await (
    await table("select=name,data", {}, "publisher")
  ).json();
  const inDatabase = new Map(rows.map((r) => [r.name, r.data]));
  const missing = publishers.filter((p) => !inDatabase.has(p.name));
  for (const p of publishers) {
    const stored = inDatabase.get(p.name);
    if (!stored) console.log(`missing: publisher/${p.name}`);
    else if (!isDeepStrictEqual(JSON.parse(JSON.stringify(p)), stored))
      console.log(`differs, left alone: publisher/${p.name}`);
  }
  if (write && missing.length > 0) {
    await table(
      "",
      {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify(missing.map((p) => ({ name: p.name, data: p }))),
      },
      "publisher",
    );
  }
  console.log(
    `${publishers.length} publishers in the file, ${rows.length} in the database. ` +
      (missing.length === 0
        ? "None missing."
        : write
          ? `Added ${missing.length}.`
          : `${missing.length} to add: run again with -- --write.`),
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
