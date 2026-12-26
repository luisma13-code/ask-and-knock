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

// Publishing sets these itself.
const SET_ON_PUBLISH = new Set(["status", "created_at", "updated_at"]);

/** True when two values are the same apart from capital letters. Web addresses must match exactly. */
function sameButCapitals(a: unknown, b: unknown): boolean {
  if (typeof a === "string" && typeof b === "string") {
    return a === b || (!/https?:/i.test(a) && a.toLowerCase() === b.toLowerCase());
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => sameButCapitals(x, b[i]));
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    if (Array.isArray(a) || Array.isArray(b)) return false;
    const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
    return [...new Set([...Object.keys(x), ...Object.keys(y)])].every(
      (k) => SET_ON_PUBLISH.has(k) || sameButCapitals(x[k], y[k]),
    );
  }
  return a === b;
}

/** True when a draft says what the live entry says, with at most its capitals changed. */
export function changesOnlyCapitals(draft: Draft, published: ContentSet): boolean {
  const live = {
    question: published.questions,
    passage: published.passages,
    evidence: published.evidence ?? [],
  }[draft.kind].find((e) => e.slug === draft.slug);
  return Boolean(live && draft.entry && sameButCapitals(live, draft.entry));
}

/**
 * The questions that can go live together because nothing but capitals changes, in them or in
 * what is published with them. Leaves out any that need another draft outside this group.
 */
export function capitalsOnlyGroup(
  drafts: Draft[],
  published: ContentSet,
  publishers: Publisher[],
): Set<string> {
  let group = drafts
    .filter((d) => d.kind === "question" && !d.note)
    .map((question) => [question, ...attachedTo(question, drafts)])
    .filter((set) => set.every((d) => changesOnlyCapitals(d, published)));
  while (group.length > 0) {
    const together = [...new Set(group.flat())];
    const wrong = new Set(problemsWith(together, published, publishers));
    if (wrong.size === 0) break;
    const fits = group.filter(
      (set) => !problemsWith(set, published, publishers).some((p) => wrong.has(p)),
    );
    // Something is wrong only in combination: leave them all for the owner to tick.
    if (fits.length === group.length) return new Set();
    group = fits;
  }
  return new Set(group.map(([question]) => question.slug));
}

/** The draft passages and finds a question needs, so they're published along with it. */
export function attachedTo(question: Draft, drafts: Draft[]): Draft[] {
  if (question.kind !== "question" || !question.entry) return [];
  const q = question.entry;
  const passages = new Set(q.verses.map((v) => v.context_page_slug));
  const box = q.tests_box;
  const linked = [q.answer_summary, box?.intro, ...(box?.tests.flatMap((t) => t.points) ?? [])];
  for (const [, slug] of linked.join(" ").matchAll(/\]\(\/passages\/([a-z0-9-]+)\)/g)) {
    passages.add(slug);
  }
  const attached = drafts.filter((d) => d.kind === "passage" && passages.has(d.slug));
  const finds = new Set([
    ...(q.evidence ?? []),
    ...attached.flatMap((d) => (d.kind === "passage" ? (d.entry?.evidence ?? []) : [])),
  ]);
  return [...attached, ...drafts.filter((d) => d.kind === "evidence" && finds.has(d.slug))];
}
