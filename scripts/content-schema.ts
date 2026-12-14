/**
 * npm run content:schema
 *
 * Writes content/_schema.yaml from the Zod schemas in src/content/schema.ts.
 * It documents every field for editors and AI agents, and the
 * `# yaml-language-server` line at the top of each content file points the
 * VS Code YAML extension at it for autocomplete and error highlighting.
 * Never edit _schema.yaml by hand; change schema.ts and re-run this.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import { z } from "zod";
import {
  bookSchema,
  evidenceSchema,
  passageSchema,
  publisherListSchema,
  questionSchema,
} from "../src/content/schema";

function definition(schema: z.ZodType) {
  const json = z.toJSONSchema(schema, { target: "draft-7", io: "input" }) as Record<
    string,
    unknown
  >;
  delete json.$schema;
  return json;
}

const doc = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "Ask & Knock content files",
  description:
    "Generated from src/content/schema.ts by `npm run content:schema`. Do not edit by hand.",
  definitions: {
    Question: definition(questionSchema),
    Passage: definition(passageSchema),
    Book: definition(bookSchema),
    Evidence: definition(evidenceSchema),
    Sources: definition(publisherListSchema),
  },
};

const header = "# GENERATED FILE. Edit src/content/schema.ts, then run `npm run content:schema`.\n";
writeFileSync(
  join(process.cwd(), "content", "_schema.yaml"),
  header + stringify(doc, { lineWidth: 100 }),
);
console.log("wrote content/_schema.yaml");
