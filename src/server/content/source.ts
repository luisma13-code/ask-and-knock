/**
 * Where published content comes from.
 *
 * Services in src/server/services only talk to a ContentSource, never to files
 * or a database directly. v1 uses the YAML files in /content. In v2 a
 * database-backed source (the parked Drizzle code, git tag v0-db-prototype)
 * can implement the same interface, and pages won't need to change.
 */
import type { QuestionFile } from "@/content/schema";
import { readQuestions } from "./files";

export interface ContentSource {
  /** Every published question. */
  listQuestions(): Promise<QuestionFile[]>;
  /** One published question, or null. */
  getQuestion(slug: string): Promise<QuestionFile | null>;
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
};

/** The source the site uses. Swap this line to change backends. */
export const content: ContentSource = fileContentSource;
