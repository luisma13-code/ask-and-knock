import "server-only";
import { readBooks, readPublishers } from "@/server/content/files";
import { content } from "@/server/content/source";
import {
  attachedTo,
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

/** Each question draft with what goes live with it and anything that blocks it. */
export async function listDraftSets(client: UserClient) {
  const drafts = await listDrafts(client);
  const published = await publishedContent();
  const publishers = readPublishers();
  const live = new Set(published.questions.map((q) => q.slug));

  const sets = drafts
    .filter((d) => d.kind === "question")
    .map((question) => {
      const attached = attachedTo(question, drafts);
      return {
        question,
        attached,
        isUpdate: live.has(question.slug),
        problems: problemsWith([question, ...attached], published, publishers),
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
  const problems = problemsWith(list, await publishedContent(), readPublishers());
  if (problems.length > 0) return refuse(...problems);

  const { error } = await client.rpc("publish_drafts", {
    drafts: list.map(({ kind, slug, updated_at }) => ({ kind, slug, updated_at })),
  });
  if (error) return refuse(error.message);
  const pages = list.flatMap((d) => (d.kind === "evidence" ? [] : [`/${d.kind}s/${d.slug}`]));
  return { problems: [], pages: ["/", "/questions", ...pages] };
}

/** Saves a small wording fix. False if the draft changed in the meantime. */
export async function saveWording(
  client: UserClient,
  slug: string,
  version: string,
  wording: { question: string; answer_summary: string },
): Promise<boolean> {
  const { data: row } = await client
    .from("content_draft")
    .select("data")
    .match({ kind: "question", slug, updated_at: version })
    .maybeSingle();
  if (!row) return false;
  return update(client, slug, version, { data: { ...row.data, ...wording } });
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
