import { describe, expect, it } from "vitest";
import { checkContent } from "@/content/check";
import type { QuestionFile } from "@/content/schema";
import { getVerseText } from "@/server/content/bible";
import { readBooks, readPassages, readQuestions } from "@/server/content/files";

describe("content files", () => {
  it("are all valid with no cross-file errors", () => {
    const { errors } = checkContent(
      {
        questions: readQuestions(),
        passages: readPassages(),
        books: readBooks(),
      },
      getVerseText,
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
      tradition: "Evangelical",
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
