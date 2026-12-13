/**
 * Where published content comes from.
 *
 * Services in src/server/services only talk to a ContentSource, never to files
 * or a database directly. v1 uses the YAML files in /content. In v2 a
 * database-backed source (the parked Drizzle code, git tag v0-db-prototype)
 * can implement the same interface, and pages won't need to change.
 */
import type { EvidenceFile, PassageFile, QuestionFile } from "@/content/schema";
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

/** The source the site uses. Swap this line to change backends. */
export const content: ContentSource = fileContentSource;
