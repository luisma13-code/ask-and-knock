/**
 * The rules for changing the publisher list on /admin/sources. Pure, so tests can call them.
 */
import { checkEvidencePublishers, checkPublishers } from "@/content/publishers";
import {
  type EvidenceFile,
  type Publisher,
  publisherSchema,
  type QuestionFile,
} from "@/content/schema";

/** What the form on /admin/sources sends for one publisher. */
export type PublisherFields = Record<
  | "name"
  | "kind"
  | "sites"
  | "channels"
  | "authors"
  | "statement"
  | "statement_from"
  | "note"
  | "checked_at",
  string
>;

/** One entry per line or comma, without blanks. */
const list = (text: string) =>
  text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

/** A web address as the list keeps it: no https://, no www., no path. */
const site = (text: string) =>
  text
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/.*$/, "")
    .toLowerCase();

/** The publisher the form describes, or what's wrong with it, in words for the owner. */
export function publisherFromForm(
  fields: PublisherFields,
): { publisher: Publisher; problems?: never } | { publisher?: never; problems: string[] } {
  const optional = (items: string[]) => (items.length > 0 ? items : undefined);
  const result = publisherSchema.safeParse({
    name: fields.name.trim(),
    kind: fields.kind,
    sites: list(fields.sites).map(site),
    channels: optional(list(fields.channels).map((c) => (c.startsWith("@") ? c : `@${c}`))),
    authors: optional(list(fields.authors)),
    statement: fields.statement.trim() || null,
    statement_from: fields.statement_from.trim() || undefined,
    note: fields.note.trim() || undefined,
    checked_at: fields.checked_at.trim(),
  });
  if (result.success) {
    // A site matches every address under it, so "org" alone would let in all of .org.
    const problems = [
      ...result.data.sites
        .filter((s) => !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s))
        .map((s) => `Websites: "${s}" isn't a web address like example.org.`),
      ...(result.data.channels ?? [])
        .filter((c) => !/^@[\w.-]+$/.test(c))
        .map((c) => `YouTube channels: "${c}" isn't a handle like @example.`),
    ];
    return problems.length > 0 ? { problems } : { publisher: result.data };
  }
  return {
    problems: result.error.issues.map((i) => {
      const field = String(i.path[0] ?? "");
      return `${LABELS[field] ?? field}: ${i.message}`;
    }),
  };
}

const LABELS: Record<string, string> = {
  name: "Name",
  kind: "May be used for",
  sites: "Websites",
  channels: "YouTube channels",
  authors: "Only these authors",
  statement: "Statement of faith",
  statement_from: "Statement from",
  note: "Note",
  checked_at: "Last checked",
};

/**
 * What a changed list would break on the live site: every published answer and
 * find must still pass with it. One line per answer or find, at most `max`.
 * Empty means the change is safe.
 */
export function problemsForLiveContent(
  publishers: Publisher[],
  live: { questions: QuestionFile[]; evidence: EvidenceFile[] },
  max = 10,
): string[] {
  const broken = [
    ...live.questions.flatMap((q) => {
      const [first] = checkPublishers(q, publishers);
      return first ? [`"${q.question}": ${first}`] : [];
    }),
    ...live.evidence.flatMap((e) => {
      const [first] = checkEvidencePublishers(e, publishers);
      return first ? [`${e.name}: ${first}`] : [];
    }),
  ];
  if (broken.length <= max) return broken;
  return [...broken.slice(0, max), `And ${broken.length - max} more.`];
}

/** The list after replacing the publisher called `original` (or adding one, when it's null). */
export function changedList(
  current: Publisher[],
  original: string | null,
  next: Publisher | null,
): { list: Publisher[]; problem?: string } {
  const rest = current.filter((p) => p.name !== original);
  if (original !== null && rest.length === current.length) {
    return { list: current, problem: `"${original}" is no longer on the list. Reload the page.` };
  }
  if (next && rest.some((p) => p.name === next.name)) {
    return { list: current, problem: `"${next.name}" is already on the list.` };
  }
  return { list: next ? [...rest, next] : rest };
}
