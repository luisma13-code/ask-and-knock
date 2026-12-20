/**
 * npm run content:export -- <folder>
 *
 * Writes every published question, passage and find in the database to
 * <folder>/content, in the same YAML format as /content. The nightly backup
 * (.github/workflows/backup.yml) runs it and commits the result.
 *
 * It uses the public key, so it can't read drafts or change anything.
 */
import { config } from "dotenv";
import { databaseConfig } from "../src/server/content/database-config";
import { readPublished, writeBackup } from "../src/server/content/export";

config({ path: ".env.database.local", quiet: true });

async function main() {
  const folder = process.argv[2];
  if (!folder) throw new Error("Say where to write, for example: npm run content:export -- backup");
  const database = databaseConfig();
  if (!database) throw new Error("SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is not set.");
  const rows = await readPublished(database);
  writeBackup(folder, rows);
  console.log(`Saved ${rows.length} published entries.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
