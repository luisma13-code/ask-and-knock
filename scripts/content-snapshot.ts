/**
 * Runs before `next build` (see "build" in package.json).
 *
 * On Vercel, copies every published question, passage and find from the
 * database over the files in content/ for this build only (nothing is
 * committed). The site falls back to those files when the database is down,
 * so the fallback then shows the answers as of this deploy, not the older copy
 * kept in the repository.
 *
 * Anywhere else (your computer, CI) it does nothing, so content/ stays as it is.
 * Set CONTENT_SNAPSHOT=1 to run it locally; it overwrites your content/ files.
 */
import {
  readPublished,
  readPublisherList,
  snapshotTarget,
  writeBackup,
} from "../src/server/content/export";

async function main() {
  const target = snapshotTarget(process.env);
  if ("skipped" in target) {
    console.log(`Content snapshot: skipped (${target.skipped}), content/ is used as it is.`);
    return;
  }
  // If the database can't answer, the build stops here, and the last good deploy stays live.
  const [rows, publishers] = await Promise.all([
    readPublished(target.database),
    readPublisherList(target.database),
  ]);
  writeBackup(".", rows, publishers);
  console.log(`Content snapshot: copied ${rows.length} published entries into content/.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
