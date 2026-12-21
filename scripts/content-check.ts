/**
 * npm run content:check [-- --strict]
 *
 * Validates every file in /content against the schema and the cross-file
 * rules in src/content/check.ts. Exits with an error code if anything is
 * wrong, so CI stops a bad file from shipping.
 *
 * Publishers come from the database when .env.database.local has its settings,
 * and otherwise from content/sources.yaml (as in CI).
 */
import { config } from "dotenv";
import { checkContent } from "../src/content/check";
import { getVerseText } from "../src/server/content/bible";
import {
  ContentError,
  readBooks,
  readEvidence,
  readPassages,
  readQuestions,
} from "../src/server/content/files";
import { loadPublishers } from "../src/server/content/publisher-list";

config({ path: ".env.database.local", quiet: true });

const strict = process.argv.includes("--strict");

async function main() {
  const set = {
    questions: readQuestions(),
    passages: readPassages(),
    books: readBooks(),
    evidence: readEvidence(),
  };
  const { errors, warnings } = checkContent(set, getVerseText, await loadPublishers());

  for (const w of warnings) console.warn(`${strict ? "error" : "warning"}: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);

  const failed = errors.length + (strict ? warnings.length : 0);
  console.log(
    `\nChecked ${set.questions.length} questions, ${set.passages.length} passages, ${set.books.length} books, ${set.evidence.length} finds: ` +
      `${errors.length} errors, ${warnings.length} warnings.`,
  );
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  if (err instanceof ContentError) {
    console.error(`error: ${err.message}`);
  } else console.error(err);
  process.exitCode = 1;
});
