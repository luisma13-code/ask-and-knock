import { checkContent, type ContentSet } from "@/content/check";
import type { EvidenceFile, PassageFile, Publisher, QuestionFile } from "@/content/schema";
import { ENTRY_SCHEMAS, type EntryKind } from "@/server/content/database";
import { getVerseText } from "@/server/content/bible";

export type DraftRow = {
  kind: EntryKind;
  slug: string;
  data: unknown;
  note: string | null;
  updated_at: string;
};

export type Draft = DraftRow &
  (
    | { kind: "question"; entry: QuestionFile | null }
    | { kind: "passage"; entry: PassageFile | null }
    | { kind: "evidence"; entry: EvidenceFile | null }
  ) & { problems: string[] };

const FOLDERS = { question: "questions", passage: "passages", evidence: "evidence" } as const;
export const draftId = (d: { kind: string; slug: string }) => `${d.kind}/${d.slug}`;

/** Checks each draft's fields. `entry` is null when they don't fit the content model. */
export function parseDraft(row: DraftRow): Draft {
  const result = ENTRY_SCHEMAS[row.kind].safeParse(row.data);
  return {
    ...row,
    entry: result.success ? result.data : null,
    problems: result.success
      ? []
      : result.error.issues.map((i) => `${i.path.join(".") || "entry"}: ${i.message}`),
  } as Draft;
}

/** The published content as it would be with these drafts in place. */
function withDrafts(published: ContentSet, drafts: Draft[]): ContentSet {
  const put = <T extends { slug: string }>(list: T[], kind: EntryKind) => {
    const bySlug = new Map(list.map((e) => [e.slug, e]));
    for (const d of drafts) if (d.kind === kind && d.entry) bySlug.set(d.slug, d.entry as never);
    return [...bySlug.values()];
  };
  return {
    books: published.books,
    questions: put(published.questions, "question"),
    passages: put(published.passages, "passage"),
    evidence: put(published.evidence ?? [], "evidence"),
  };
}

/**
 * Everything that would be wrong with the site if these drafts were published
 * together: the same rules as `npm run content:check -- --strict`. Problems the
 * published content already has are left out.
 */
export function problemsWith(
  drafts: Draft[],
  published: ContentSet,
  publishers: Publisher[],
): string[] {
  const check = (set: ContentSet) => {
    const { errors, warnings } = checkContent(set, getVerseText, publishers);
    return [...errors, ...warnings];
  };
  const before = new Set(check(published));
  return [
    ...drafts.flatMap((d) => d.problems.map((p) => `${FOLDERS[d.kind]}/${d.slug}: ${p}`)),
    ...check(withDrafts(published, drafts)).filter((p) => !before.has(p)),
  ];
}

/** The draft passages and finds a question needs, so they're published along with it. */
export function attachedTo(question: Draft, drafts: Draft[]): Draft[] {
  if (question.kind !== "question" || !question.entry) return [];
  const q = question.entry;
  const passages = new Set(q.verses.map((v) => v.context_page_slug));
  for (const [, slug] of q.answer_summary.matchAll(/\]\(\/passages\/([a-z0-9-]+)\)/g)) {
    passages.add(slug);
  }
  const attached = drafts.filter((d) => d.kind === "passage" && passages.has(d.slug));
  const finds = new Set([
    ...(q.evidence ?? []),
    ...attached.flatMap((d) => (d.kind === "passage" ? (d.entry?.evidence ?? []) : [])),
  ]);
  return [...attached, ...drafts.filter((d) => d.kind === "evidence" && finds.has(d.slug))];
}
