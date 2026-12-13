/**
 * Reads and validates the YAML files in /content.
 *
 * Reads are synchronous on purpose: the files are small, they are read at
 * build time to render static pages, and the results are kept in memory in
 * production. In development they are re-read on every call, so saving a file
 * shows up on the next page refresh.
 *
 * Plain Node (no `server-only`), so scripts like content:check can use it too.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import type { z } from "zod";
import {
  bookSchema,
  evidenceSchema,
  passageSchema,
  publisherListSchema,
  questionSchema,
  type BookFile,
  type EvidenceFile,
  type PassageFile,
  type Publisher,
  type QuestionFile,
} from "@/content/schema";

export const CONTENT_DIR = join(process.cwd(), "content");

export class ContentError extends Error {}

/** Parses one YAML file and validates it with `schema`. */
function readFile<S extends z.ZodType>(path: string, schema: S): z.infer<S> {
  let data: unknown;
  try {
    data = parse(readFileSync(join(process.cwd(), path), "utf8"));
  } catch (err) {
    throw new ContentError(`${path}: not valid YAML. ${(err as Error).message}`);
  }
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".") || "(file)"}: ${i.message}`)
      .join("\n");
    throw new ContentError(`${path} has problems:\n${issues}`);
  }
  return result.data;
}

/** Parses every .yaml file in a content folder and validates it with `schema`. */
export function readFolder<S extends z.ZodType>(folder: string, schema: S): z.infer<S>[] {
  const dir = join(CONTENT_DIR, folder);
  let names: string[];
  try {
    names = readdirSync(dir)
      .filter((n) => n.endsWith(".yaml"))
      .sort();
  } catch {
    return []; // folder not created yet
  }

  return names.map((name) => {
    const path = `content/${folder}/${name}`;
    const entity = readFile(path, schema) as z.infer<S> & { slug?: string };
    if (entity.slug !== undefined && `${entity.slug}.yaml` !== name) {
      throw new ContentError(`${path}: slug "${entity.slug}" must match the file name.`);
    }
    return entity;
  });
}

const memo = new Map<string, unknown>();

/** Caches in production; re-reads in development and tests. */
function cached<T>(key: string, load: () => T): T {
  if (process.env.NODE_ENV !== "production") return load();
  if (!memo.has(key)) memo.set(key, load());
  return memo.get(key) as T;
}

export function readQuestions(): QuestionFile[] {
  return cached("questions", () => readFolder("questions", questionSchema));
}

export function readPassages(): PassageFile[] {
  return cached("passages", () => readFolder("passages", passageSchema));
}

export function readEvidence(): EvidenceFile[] {
  return cached("evidence", () => readFolder("evidence", evidenceSchema));
}

export function readBooks(): BookFile[] {
  return cached("books", () => readFolder("books", bookSchema));
}

/** The publishers the site may link to (content/sources.yaml). */
export function readPublishers(): Publisher[] {
  return cached(
    "publishers",
    () => readFile("content/sources.yaml", publisherListSchema).publishers,
  );
}
