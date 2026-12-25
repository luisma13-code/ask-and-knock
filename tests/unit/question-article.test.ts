/** Where a question page's passage links go: the passage's page, or lower down a draft. */
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { expect, it } from "vitest";
import { QuestionArticle } from "@/components/question-article";
import { fileContentSource } from "@/server/content/source";
import { toQuestionPage } from "@/server/services/questions";

const file = (await fileContentSource.getQuestion("does-god-exist"))!;
const [verse] = file.verses;
const q = await toQuestionPage({
  ...file,
  answer_summary:
    "See [one](/passages/new-one), [two](/passages/old-one) and [three](/questions/a).",
  verses: [{ ...verse, context_page_slug: "new-one" }],
  related: [],
});
const hrefs = (props: Parameters<typeof QuestionArticle>[0]) =>
  [...renderToStaticMarkup(createElement(QuestionArticle, props)).matchAll(/href="([^"]+)"/g)]
    .map(([, href]) => href)
    .filter((href) => /new-one|old-one|\/questions\/a$/.test(href));

it("offers sharing only when the page asks for it, so never on a draft", () => {
  const html = (share: boolean) =>
    renderToStaticMarkup(createElement(QuestionArticle, { q, share }));
  expect(html(true)).toContain("https://askandknock.com/questions/does-god-exist");
  expect(html(false)).not.toContain("Copy link");
});

it("shows the box of historical tests only when a question has one", async () => {
  const tests_box = {
    title: "The tests",
    tests: [
      { name: "Early", asks: "How early?", result: "See [Luke](/passages/new-one)." },
      { name: "Copies", asks: "How many?", result: "Many." },
    ],
    tables: [
      {
        title: "Copies compared",
        columns: ["Work", "Copies"],
        rows: [
          ["Iliad", "1,750"],
          ["New Testament", "5,000"],
        ],
      },
    ],
    sources: file.sources,
  };
  const withBox = await toQuestionPage({ ...file, tests_box });
  const passageHref = (slug: string) => `#${slug}`;
  const html = renderToStaticMarkup(createElement(QuestionArticle, { q: withBox, passageHref }));
  expect(html).toContain("Early.</strong> How early?");
  expect(html).toContain('href="#new-one"');
  expect(html).toMatch(/<th[^>]*scope="row"[^>]*>Iliad<\/th>/);
  expect(renderToStaticMarkup(createElement(QuestionArticle, { q }))).not.toContain('id="tests"');
});

it("links to the passage pages", () => {
  expect(hrefs({ q })).toEqual([
    "/passages/new-one",
    "/passages/old-one",
    "/questions/a",
    "/passages/new-one",
  ]);
});

it("can send a draft's new passages elsewhere, from the answer and from the verses", () => {
  const passageHref = (slug: string) => (slug === "new-one" ? "#new-one" : `/passages/${slug}`);
  expect(hrefs({ q, passageHref })).toEqual([
    "#new-one",
    "/passages/old-one",
    "/questions/a",
    "#new-one",
  ]);
});
