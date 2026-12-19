/**
 * Where published content comes from.
 *
 * Services in src/server/services only talk to a ContentSource, never to files
 * or a database directly. The live site reads the database (./database.ts).
 * Without database settings, as in CI or a fresh clone, the same content comes
 * from the YAML files in /content.
 */
import type { EvidenceFile, PassageFile, QuestionFile } from "@/content/schema";
import { databaseConfig, databaseContentSource } from "./database";
import { readEvidence, readPassages, readQuestions } from "./files";

export interface ContentSource {
  /** Every published question. */
  listQuestions(): Promise<QuestionFile[]>;
  /** One published question, or null. */
  getQuestion(slug: string): Promise<QuestionFile | null>;
  /** Every published "Read in context" passage. */
  listPassages(): Promise<PassageFile[]>;
  /** One published passage, or null. */
  getPassage(slug: string): Promise<PassageFile | null>;
  /** Every published find from history. */
  listEvidence(): Promise<EvidenceFile[]>;
}

// Filter once per loaded set of files, so callers get the same array back while
// the content is unchanged (search uses that to reuse its index).
let lastLoaded: QuestionFile[] | null = null;
let lastPublished: QuestionFile[] = [];
function publishedQuestions(): QuestionFile[] {
  const all = readQuestions();
  if (all !== lastLoaded) {
    lastLoaded = all;
    lastPublished = all.filter((q) => q.status === "published");
  }
  return lastPublished;
}

export const fileContentSource: ContentSource = {
  async listQuestions() {
    return publishedQuestions();
  },
  async getQuestion(slug) {
    return publishedQuestions().find((q) => q.slug === slug) ?? null;
  },
  async listPassages() {
    return readPassages().filter((p) => p.status === "published");
  },
  async getPassage(slug) {
    return readPassages().find((p) => p.slug === slug && p.status === "published") ?? null;
  },
  async listEvidence() {
    return readEvidence().filter((e) => e.status === "published");
  },
};

/** The source the site uses: the database when its settings are there, otherwise the files. */
export const content: ContentSource = databaseConfig() ? databaseContentSource : fileContentSource;

/**
 * Published questions for search, which runs on each visit instead of being
 * prebuilt. If the database can't be reached, it searches the copy in the files
 * rather than showing an error.
 */
export async function listSearchableQuestions(): Promise<QuestionFile[]> {
  try {
    return await content.listQuestions();
  } catch (err) {
    console.error("Search is using the content files:", err);
    return fileContentSource.listQuestions();
  }
}
