/** The rules a draft must pass before it can be published. */
import { describe, expect, it } from "vitest";
import {
  attachedTo,
  capitalsOnlyGroup,
  changesOnlyCapitals,
  type DraftRow,
  parseDraft,
  problemsWith,
} from "@/server/admin/check-drafts";
import { adminEnabled } from "@/server/admin/supabase";
import { readBooks, readPublishers } from "@/server/content/files";
import { fileContentSource } from "@/server/content/source";

const published = {
  questions: await fileContentSource.listQuestions(),
  passages: await fileContentSource.listPassages(),
  evidence: await fileContentSource.listEvidence(),
  books: readBooks(),
};
const publishers = readPublishers();
const base = published.questions.find((q) => q.slug === "does-god-exist")!;
const passage = published.passages.find((p) => p.slug === base.verses[0].context_page_slug)!;

const draft = (kind: DraftRow["kind"], data: { slug: string } & Record<string, unknown>) =>
  parseDraft({ kind, slug: data.slug, data, note: null, updated_at: "2026-12-20T00:00:00Z" });
const question = (change: object) =>
  draft("question", { ...base, status: "draft", slug: "a-new-question", ...change });
const problems = (...drafts: ReturnType<typeof draft>[]) =>
  problemsWith(drafts, published, publishers);

describe("checking drafts", () => {
  it("accepts a complete new question", () => {
    expect(problems(question({}))).toEqual([]);
  });

  it("refuses a changed verse, an unapproved source and a missing source", () => {
    const verses = [{ ...base.verses[0], text: "Not what it says." }, ...base.verses.slice(1)];
    expect(problems(question({ verses })).join()).toContain("doesn't match the BSB");
    const sources = [{ ...base.sources[0], url: "https://unknown.example/a" }, base.sources[1]];
    expect(problems(question({ sources })).length).toBeGreaterThan(0);
    expect(problems(question({ sources: base.sources.slice(0, 1) })).join()).toContain("needs 2–3");
  });

  it("reports fields that don't fit the content model", () => {
    const broken = question({ category: "no-such-topic" });
    expect(broken.entry).toBeNull();
    expect(problems(broken).join()).toContain("category");
  });

  it("publishes a question's new passage along with it", () => {
    const newPassage = draft("passage", { ...passage, slug: "a-new-passage" });
    const q = question({
      verses: [{ ...base.verses[0], context_page_slug: "a-new-passage" }, ...base.verses.slice(1)],
    });
    expect(attachedTo(q, [q, newPassage])).toEqual([newPassage]);
    expect(problems(q).join()).toContain('missing passage "a-new-passage"');
    expect(problems(q, newPassage)).toEqual([]);
  });

  it("notices when a draft would break a published page", () => {
    const linked = published.questions.flatMap((q) => q.related)[0];
    const target = published.questions.find((q) => q.slug === linked.slug)!;
    const renamed = draft("question", { ...target, question: "A different title?" });
    expect(problems(renamed).join()).toContain("related title");
  });
});

describe("drafts that only change capitals", () => {
  const shout = (text: string) => text.replace(/\bGod\b/g, "GOD");
  const capitals = draft("question", { ...base, answer_summary: shout(base.answer_summary) });
  const only = (d: ReturnType<typeof draft>) => changesOnlyCapitals(d, published);
  const group = (...drafts: ReturnType<typeof draft>[]) => [
    ...capitalsOnlyGroup(drafts, published, publishers),
  ];

  it("spots them, and nothing else", () => {
    expect(capitals.data).not.toEqual(base);
    expect(only(capitals)).toBe(true);
    expect(only(draft("question", { ...base, created_at: "2020-01-01" }))).toBe(true);
    expect(only(question({}))).toBe(false); // not live yet
    const longer = { ...base, answer_summary: `${base.answer_summary} More.` };
    expect(only(draft("question", longer))).toBe(false);
    expect(only(draft("question", { ...base, sources: base.sources.slice(1) }))).toBe(false);
    const url = base.sources[0].url.toUpperCase();
    const sources = [{ ...base.sources[0], url }, ...base.sources.slice(1)];
    expect(only(draft("question", { ...base, sources }))).toBe(false);
  });

  it("leaves out a question whose passage changes more, or that was sent back", () => {
    expect(group(capitals)).toEqual([base.slug]);
    expect(group(capitals, draft("passage", { ...passage }))).toEqual([base.slug]);
    const reworded = draft("passage", { ...passage, title: "Another title" });
    expect(group(capitals, reworded)).toEqual([]);
    expect(group({ ...capitals, note: "Please fix" })).toEqual([]);
  });

  it("takes a new title only together with the drafts that link to it", () => {
    const slug = published.questions.flatMap((q) => q.related)[0].slug;
    const target = published.questions.find((q) => q.slug === slug)!;
    const title = target.question.toUpperCase();
    const renamed = draft("question", { ...target, question: title });
    const linking = published.questions
      .filter((q) => q.slug !== slug && q.related.some((r) => r.slug === slug))
      .map((q) =>
        draft("question", {
          ...q,
          related: q.related.map((r) => (r.slug === slug ? { ...r, title } : r)),
        }),
      );
    expect(group(renamed, capitals)).toEqual([base.slug]);
    expect(group(renamed, ...linking)).toHaveLength(linking.length + 1);
  });
});

describe("where the private page is on", () => {
  const db = { SUPABASE_URL: "https://db.example", SUPABASE_PUBLISHABLE_KEY: "k" };
  const local = { ...db, SUPABASE_URL: "http://127.0.0.1:55321" };
  it("is the live site, or a computer with its own database, never a preview", () => {
    expect(adminEnabled({ ...db, VERCEL_ENV: "production" })).toBe(true);
    expect(adminEnabled(local)).toBe(true);
    expect(adminEnabled(db)).toBe(false); // a computer connected to the live database
    expect(adminEnabled({ ...db, VERCEL_ENV: "preview" })).toBe(false);
    expect(adminEnabled({ VERCEL_ENV: "production" })).toBe(false);
  });
});
