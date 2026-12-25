import "server-only";
import { questionSchema } from "@/content/schema";
import { readBooks } from "@/server/content/files";
import { content, listPublishers } from "@/server/content/source";
import {
  attachedTo,
  capitalsOnlyGroup,
  type Draft,
  draftId,
  type DraftRow,
  parseDraft,
  problemsWith,
} from "./check-drafts";
import type { UserClient } from "./supabase";

export async function listDrafts(client: UserClient): Promise<Draft[]> {
  const { data, error } = await client
    .from("content_draft")
    .select("kind, slug, data, note, updated_at")
    .order("created_at");
  if (error) throw new Error(`Couldn't read the drafts: ${error.message}`);
  return (data as DraftRow[]).map(parseDraft);
}

async function publishedContent() {
  const [questions, passages, evidence] = await Promise.all([
    content.listQuestions(),
    content.listPassages(),
    content.listEvidence(),
  ]);
  return { questions, passages, evidence, books: readBooks() };
}

/** Each question draft with what goes live with it, what blocks it, and links to other drafts. */
export async function listDraftSets(client: UserClient) {
  const drafts = await listDrafts(client);
  const published = await publishedContent();
  const publishers = await listPublishers();
  // What would still be wrong if everything waiting were published together. A problem that
  // goes away then is only a link to another draft, so the two can be ticked together.
  const waiting = drafts.filter((d) => !d.note);
  const always = new Set(problemsWith(waiting, published, publishers));
  const capitalsOnly = capitalsOnlyGroup(drafts, published, publishers);
  const live = new Map(published.questions.map((q) => [q.slug, q]));

  const sets = drafts
    .filter((d) => d.kind === "question")
    .map((question) => {
      const attached = attachedTo(question, drafts);
      const alone = problemsWith([question, ...attached], published, publishers);
      return {
        question,
        attached,
        /** Whether it, and all that goes live with it, only changes capitals. */
        capitalsOnly: capitalsOnly.has(question.slug),
        /** The published answer this draft would replace, if there is one. */
        live: live.get(question.slug) ?? null,
        problems: alone.filter((p) => question.note || always.has(p)),
        needsOthers: question.note ? [] : alone.filter((p) => !always.has(p)),
      };
    });
  const used = new Set(sets.flatMap((s) => s.attached.map(draftId)));
  const loose = drafts.filter((d) => d.kind !== "question" && !used.has(draftId(d)));
  return { sets, loose };
}

export type DraftSet = Awaited<ReturnType<typeof listDraftSets>>["sets"][number];

/**
 * Publishes the chosen questions with their passages and finds, all or nothing.
 * `seen` maps each draft to the version the owner had on screen.
 * Returns the problems that stopped it, or the addresses of the pages it changed.
 */
export async function publishQuestions(
  client: UserClient,
  slugs: string[],
  seen: Map<string, string>,
): Promise<{ problems: string[]; pages: string[] }> {
  const refuse = (...problems: string[]) => ({ problems, pages: [] });
  const drafts = await listDrafts(client);
  const chosen = new Map<string, Draft>();
  for (const slug of slugs) {
    const question = drafts.find((d) => d.kind === "question" && d.slug === slug);
    if (!question) return refuse(`"${slug}" is no longer a draft. Reload the page.`);
    if (question.note) return refuse(`"${slug}" was sent back. Wait for the new version.`);
    for (const d of [question, ...attachedTo(question, drafts)]) chosen.set(draftId(d), d);
  }
  if (chosen.size === 0) return refuse("Choose at least one draft.");

  const list = [...chosen.values()];
  if (list.some((d) => seen.get(draftId(d)) !== d.updated_at)) {
    return refuse("A draft changed since you opened this page. Reload and read it again.");
  }
  // Checked together, so two new questions may link to each other.
  const problems = problemsWith(list, await publishedContent(), await listPublishers());
  if (problems.length > 0) return refuse(...problems);

  const { error } = await client.rpc("publish_drafts", {
    drafts: list.map(({ kind, slug, updated_at }) => ({ kind, slug, updated_at })),
  });
  if (error) return refuse(error.message);
  const pages = list.flatMap((d) => (d.kind === "evidence" ? [] : [`/${d.kind}s/${d.slug}`]));
  return { problems: [], pages: ["/", "/questions", ...pages] };
}

/**
 * Saves a small wording fix, and takes back the owner's note if there was one:
 * they've now made the change themselves. Returns what's wrong, if anything.
 */
export async function saveWording(
  client: UserClient,
  slug: string,
  version: string,
  wording: { question: string; answer_summary: string; show_crisis_line: boolean },
): Promise<string[]> {
  const fields = questionSchema
    .pick({ question: true, answer_summary: true, show_crisis_line: true })
    .safeParse(wording);
  if (!fields.success) {
    return fields.error.issues.map((i) =>
      i.path[0] === "question"
        ? "The question needs 5 to 200 characters."
        : "The short answer can't be empty.",
    );
  }
  const changed = ["The draft changed in the meantime. Reload the page and try again."];
  const { data: row, error } = await client
    .from("content_draft")
    .select("data")
    .match({ kind: "question", slug, updated_at: version })
    .maybeSingle();
  if (error) throw new Error(`Couldn't read the draft: ${error.message}`);
  if (!row) return changed;
  const saved = await update(client, slug, version, {
    data: { ...row.data, ...fields.data },
    note: null,
  });
  return saved ? [] : changed;
}

export const sendBack = (client: UserClient, slug: string, version: string, note: string) =>
  update(client, slug, version, { note });

async function update(client: UserClient, slug: string, version: string, change: object) {
  const { data, error } = await client
    .from("content_draft")
    .update(change)
    .match({ kind: "question", slug, updated_at: version })
    .select("slug");
  if (error) throw new Error(`Couldn't save the draft: ${error.message}`);
  return data.length === 1;
}
