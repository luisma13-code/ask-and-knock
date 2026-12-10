/**
 * One-time migration (v1 phase 1): writes the old database seed
 * (src/server/db/seed-data.ts, kept at git tag v0-db-prototype) to
 * content/questions/<slug>.yaml.
 *
 * Kept in the repo as a record of how the files were made. Running it again
 * overwrites the 10 original question files, so only do that on purpose.
 *
 *   npx tsx scripts/export-seed-to-content.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Document, Scalar, visit } from "yaml";
import { questionSchema, type QuestionFile, type ResourceEntry } from "../src/content/schema";
import type { CategorySlug } from "../src/content/categories";
import { slugify } from "../src/lib/schemas";
import {
  DRAFT_SHORT_ANSWERS,
  SEED_ORGS,
  SEED_RESOURCES,
} from "../src/server/db/seed-data";

const QUESTIONS: Array<[string, CategorySlug]> = [
  ["Does God exist?", "gods-existence"],
  ["Where does morality come from?", "gods-existence"],
  ["Why does God allow suffering and evil?", "suffering-and-evil"],
  ["Is the Bible reliable?", "the-bible"],
  ["Can we trust the Gospels?", "the-bible"],
  ["Did Jesus really exist?", "jesus-and-the-resurrection"],
  ["Is the resurrection historical?", "jesus-and-the-resurrection"],
  ["Is Jesus really God?", "jesus-and-the-resurrection"],
  ["Do all religions lead to the same God?", "other-religions"],
  ["Do science and faith conflict?", "science-and-faith"],
];

const ROLE_ORDER = ["start_here", "go_deeper", "objection", "other_view"] as const;
const orgName = (slug: string) => SEED_ORGS.find((o) => o.slug === slug)!.name;

const outDir = join(process.cwd(), "content", "questions");
mkdirSync(outDir, { recursive: true });

for (const [title, category] of QUESTIONS) {
  const slug = slugify(title);

  const linked = SEED_RESOURCES.flatMap((r) =>
    r.links.filter((l) => l.question === slug).map((l) => ({ r, role: l.role, rank: l.rank ?? 0 })),
  ).sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.rank - b.rank);

  const resources: ResourceEntry[] = linked.map(({ r, role }) => ({
    slug: r.slug,
    title: r.title,
    url: r.url,
    type: r.type,
    role,
    creator: r.creator ?? null,
    organization: orgName(r.org),
    audience: r.audience,
    tradition: r.tradition,
    duration_minutes: r.durationMinutes ?? null,
    summary: r.summary,
  }));

  const related = QUESTIONS.filter(([t, c]) => c === category && t !== title).map(([t]) => ({
    slug: slugify(t),
    title: t,
  }));

  const file: QuestionFile = {
    slug,
    question: title,
    category,
    status: "published",
    author: "Luis Alvarado",
    reviewed_by: "",
    reviewed_at: null,
    created_at: "2026-11-25",
    updated_at: "2026-12-10",
    locale: "en",
    // Phase 4 rewrites these answers from 2–3 cited sources and adds verses.
    answer_summary: DRAFT_SHORT_ANSWERS[slug],
    sources: [],
    verses: [],
    resources,
    related,
  };

  questionSchema.parse(file);
  const header = "# yaml-language-server: $schema=../_schema.yaml#/definitions/Question\n";
  writeFileSync(join(outDir, `${slug}.yaml`), header + toYaml(file));
  console.log(`wrote content/questions/${slug}.yaml (${resources.length} resources)`);
}

/** YAML with long text as folded blocks (`>-`), which are easiest to edit by hand. */
function toYaml(value: unknown): string {
  const doc = new Document(value);
  visit(doc, {
    Scalar(_key, node) {
      if (typeof node.value === "string" && node.value.length > 80) node.type = Scalar.BLOCK_FOLDED;
    },
  });
  return doc.toString({ lineWidth: 100 });
}
