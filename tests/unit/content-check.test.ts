import { describe, expect, it } from "vitest";
import { checkContent } from "@/content/check";
import type { QuestionFile } from "@/content/schema";
import { getVerseText } from "@/server/content/bible";
import { readBooks, readPassages, readPublishers, readQuestions } from "@/server/content/files";

describe("content files", () => {
  it("are all valid with no cross-file errors", () => {
    const { errors } = checkContent(
      {
        questions: readQuestions(),
        passages: readPassages(),
        books: readBooks(),
      },
      getVerseText,
      readPublishers(),
    );
    expect(errors).toEqual([]);
  });
});

const base: QuestionFile = {
  slug: "a",
  question: "Question A?",
  category: "gods-existence",
  answer_summary: "word ".repeat(120),
  sources: [],
  verses: [],
  resources: [
    {
      slug: "r1",
      title: "R1",
      url: "https://example.org",
      type: "article",
      role: "start_here",
      creator: null,
      organization: "Org",
      audience: "beginner",
      duration_minutes: null,
      summary: "s",
    },
  ],
  related: [],
  status: "published",
  author: "x",
  reviewed_by: "",
  reviewed_at: null,
  created_at: "2026-12-10",
  updated_at: "2026-12-10",
  locale: "en",
};

describe("checkContent rules", () => {
  it("rejects answers that lean on how many people agree", () => {
    const check = (text: string) =>
      checkContent({
        questions: [{ ...base, answer_summary: `${text} ${"word ".repeat(120)}` }],
        passages: [],
        books: [],
      }).errors.filter((e) => e.includes("rests on numbers"));
    expect(check("Most Christians agree.")).toHaveLength(1);
    expect(check("Christians believe God is one.")).toHaveLength(1);
    expect(check("Many scholars date it early.")).toHaveLength(1);
    expect(check("For Christians, Christmas is about Jesus.")).toHaveLength(1);
    expect(check("Christianity teaches that God is one.")).toHaveLength(1);
    expect(check("This is a core Christian belief.")).toHaveLength(1);
    expect(check("The Bible teaches that God is one.")).toEqual([]);
    expect(check("Christians who trust the Bible differ on this.")).toEqual([]);
  });

  it("checks the bold text and links in an answer", () => {
    const check = (text: string) =>
      checkContent({
        questions: [{ ...base, answer_summary: `${text} ${"word ".repeat(120)}` }],
        passages: [],
        books: [],
      }).errors.filter((e) => e.includes("the answer"));
    expect(check("**One** and **two**.")).toEqual([]);
    expect(check("**One**, **two** and **three**.")).toHaveLength(1);
    expect(check("An **unclosed mark.")).toHaveLength(1);
    expect(check("See [another site](https://example.org).")).toHaveLength(1);
    expect(check("See [a page](/passages/missing).")).toHaveLength(1);
    expect(check(`See [this page](/questions/${base.slug}).`)).toHaveLength(1);
  });

  it("checks that a language note cites a real verse in the right testament", () => {
    const check = (language: "hebrew" | "greek", reference: string) =>
      checkContent(
        {
          questions: [
            {
              ...base,
              language_notes: [
                {
                  word: "x",
                  transliteration: "x",
                  language,
                  reference,
                  text: "t",
                  source: { name: "n", title: "t", url: "https://example.org" },
                },
              ],
            },
          ],
          passages: [],
          books: [],
        },
        getVerseText,
      ).errors;

    expect(check("hebrew", "Exodus 34:6")).toEqual([]);
    expect(check("greek", "Luke 14:26")).toEqual([]);
    expect(check("greek", "Exodus 34:6")).toHaveLength(1);
    expect(check("hebrew", "Exodus 34:99")).toHaveLength(1);
    expect(check("hebrew", "not a verse")).toHaveLength(1);
  });

  it("needs a church or ministry and a date with a reviewer's name, and a name with those", () => {
    const check = (q: Partial<QuestionFile>) =>
      checkContent({ questions: [{ ...base, ...q }], passages: [], books: [] }).errors;

    expect(check({})).toEqual([]);
    expect(check({ reviewed_by: "Jane Doe" })).toHaveLength(2);
    expect(check({ reviewed_at: "2026-12-11" })).toHaveLength(1);
    expect(
      check({
        reviewed_by: "Jane Doe",
        reviewer_title: "Rev.",
        reviewer_organization: "Example Church",
        reviewed_at: "2026-12-11",
      }),
    ).toEqual([]);
  });

  it("catches a missing start_here, a broken related link and a missing passage", () => {
    const q: QuestionFile = {
      ...base,
      resources: base.resources.map((r) => ({ ...r, role: "go_deeper" as const })),
      related: [{ slug: "nope", title: "Nope" }],
      verses: [
        { reference: "John 1:1", translation: "BSB", text: "t", context_page_slug: "john-1-1-5" },
      ],
    };
    const { errors } = checkContent({ questions: [q], passages: [], books: [] });
    expect(errors).toHaveLength(3);
  });

  it("catches verse text that doesn't match the BSB", () => {
    const q: QuestionFile = {
      ...base,
      verses: [
        {
          reference: "John 3:16",
          translation: "BSB",
          text: "For God so loved the world that he gave his only begotten Son",
          context_page_slug: "john-3-16-21",
        },
      ],
    };
    const { errors } = checkContent({ questions: [q], passages: [], books: [] }, getVerseText);
    expect(errors.join(" ")).toMatch(/John 3:16 text doesn't match the BSB/);
  });

  it("only warns about sources and verses that later phases add", () => {
    const { errors, warnings } = checkContent({ questions: [base], passages: [], books: [] });
    expect(errors).toEqual([]);
    expect(warnings.join(" ")).toMatch(/sources.*verses/);
    expect(warnings.join(" ")).toMatch(/no study notes yet for Genesis/);
  });
});
