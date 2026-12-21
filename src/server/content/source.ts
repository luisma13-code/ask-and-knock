/**
 * Where published content comes from.
 *
 * Services in src/server/services only talk to a ContentSource, never to files
 * or a database directly. The live site reads the database (./database.ts).
 * Without database settings, as in CI or a fresh clone, the same content comes
 * from the YAML files in /content.
 */
import type { EvidenceFile, PassageFile, Publisher, QuestionFile } from "@/content/schema";
import { databaseContentSource, listDatabasePublishers } from "./database";
import { databaseConfig } from "./database-config";
import { readEvidence, readPassages, readPublishers, readQuestions } from "./files";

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

/** The publishers the site may link to, from the same place as the content. */
export const listPublishers = (): Promise<Publisher[]> =>
  content === databaseContentSource ? listDatabasePublishers() : Promise.resolve(readPublishers());

const RETRY_AFTER_MS = 30_000;
let retryAt = 0;

/**
 * The database's answer, or the files' if it fails or times out. Only for
 * reads that run on each visit, such as search: they should work, if a little
 * out of date, while the database is down. After a failure, the next reads go
 * straight to the files for a while instead of waiting again.
 */
async function orFromFiles<T>(read: (source: ContentSource) => Promise<T>): Promise<T> {
  // A build must fail instead, so it can't publish old content.
  if (content === fileContentSource || process.env.NEXT_PHASE === "phase-production-build") {
    return read(content);
  }
  if (performance.now() < retryAt) return read(fileContentSource);

  try {
    return await read(content);
  } catch (err) {
    console.error("Using the content files instead of the database:", err);
    retryAt = performance.now() + RETRY_AFTER_MS;
    return read(fileContentSource);
  }
}

/** Published questions for search. */
export const listSearchableQuestions = () => orFromFiles((source) => source.listQuestions());

/** One passage, for the translations a visitor asks for. */
export const getPassageOnRequest = (slug: string) =>
  orFromFiles((source) => source.getPassage(slug));

/** Everything the sitemap lists. */
export const listSitemapContent = () =>
  orFromFiles(async (source) => {
    const [questions, passages] = await Promise.all([
      source.listQuestions(),
      source.listPassages(),
    ]);
    return { questions, passages };
  });
