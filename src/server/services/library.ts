import "server-only";
import { readPublishers } from "@/server/content/files";
import { content } from "@/server/content/source";
import { getEvidence } from "./evidence";

/**
 * What the home page's Seek section points to: the resources behind the answers
 * and the finds from history. Counts come from the content files, so they stay
 * right as questions are added.
 */
export async function getLibraryOverview() {
  const questions = await content.listQuestions();
  const approved = new Set(
    readPublishers()
      .filter((p) => p.kind === "approved")
      .map((p) => p.name),
  );

  // Resources from approved ministries only ("Other perspectives" are left out), each counted once.
  const resources = new Map<string, { type: string; organization: string }>();
  for (const q of questions) {
    for (const r of q.resources) {
      if (r.role !== "other_view" && approved.has(r.organization)) resources.set(r.url, r);
    }
  }
  const count = (type: string) => [...resources.values()].filter((r) => r.type === type).length;
  // Ministries by how many resources they have here, most first.
  const perMinistry = new Map<string, number>();
  for (const r of resources.values()) {
    perMinistry.set(r.organization, (perMinistry.get(r.organization) ?? 0) + 1);
  }
  const ministries = [...perMinistry.entries()]
    .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);

  // Each find, with the first answer (or else Bible passage) that cites it, so the card can link there.
  const finds = await getEvidence((await content.listEvidence()).map((e) => e.slug));
  const passages = await content.listPassages();
  const evidence = finds.map((e) => {
    const q = questions.find((q) => q.evidence?.includes(e.slug));
    const p = passages.find((p) => p.evidence?.includes(e.slug));
    const citedIn = q
      ? { href: `/questions/${q.slug}`, label: q.question }
      : p
        ? { href: `/passages/${p.slug}`, label: `Read ${p.reference} in context` }
        : null;
    return { ...e, citedIn };
  });

  return {
    resourceCounts: {
      article: count("article"),
      video: count("video"),
      podcast: count("podcast"),
      book: count("book"),
    },
    ministries,
    evidence,
  };
}
