import { describe, expect, it } from "vitest";
import { checkPublishers } from "@/content/publishers";
import { publisherSchema, type Publisher, type QuestionFile } from "@/content/schema";

const publisher = (p: Partial<Publisher> & Pick<Publisher, "name" | "kind">): Publisher => ({
  sites: [],
  statement: "https://example.org/faith",
  checked_at: "2026-12-13",
  ...p,
});

const list = [
  publisher({ name: "Good", kind: "approved", sites: ["good.org"], channels: ["@good"] }),
  publisher({ name: "Books", kind: "approved", sites: ["books.com"], authors: ["A. Writer"] }),
  publisher({ name: "Lexicon", kind: "reference", sites: ["lexicon.com"] }),
  publisher({ name: "Museum", kind: "museum", sites: ["museum.org"] }),
  publisher({ name: "Skeptic", kind: "other_view", sites: ["skeptic.org"] }),
  publisher({ name: "Group", kind: "own_teaching", sites: ["group.org"] }),
];

const source = (url: string) => ({ name: "n", title: "t", url });
const resource = (
  organization: string,
  url: string,
  role: QuestionFile["resources"][number]["role"] = "go_deeper",
): QuestionFile["resources"][number] => ({
  slug: "r",
  title: "R",
  url,
  type: "article",
  role,
  creator: null,
  organization,
  audience: "beginner",
  duration_minutes: null,
  summary: "s",
});
const check = (q: Partial<Parameters<typeof checkPublishers>[0]>) =>
  checkPublishers({ sources: [source("https://www.good.org/a")], resources: [], ...q }, list);

describe("checkPublishers", () => {
  it("accepts approved publishers and their subdomains", () => {
    expect(
      check({ resources: [resource("Good", "https://blog.good.org/x", "start_here")] }),
    ).toEqual([]);
  });

  it("rejects publishers that aren't listed, including look-alike addresses", () => {
    expect(check({ sources: [source("https://notgood.org/a")] })[0]).toContain(
      "isn't from a publisher on the approved list",
    );
    expect(check({ resources: [resource("Unknown", "https://unknown.org")] })[0]).toContain(
      '"Unknown" isn\'t on the approved list',
    );
  });

  it("keeps museums to evidence cards", () => {
    expect(
      check({ sources: [source("https://good.org/a"), source("https://museum.org/a")] })[0],
    ).toContain("only be cited on an evidence card");
    expect(check({ resources: [resource("Museum", "https://museum.org/a")] })[0]).toContain(
      "can't be a resource",
    );
  });

  it("needs an approved source, whatever else is cited", () => {
    const problems = check({
      sources: [source("https://lexicon.com/a"), source("https://group.org/a")],
    });
    expect(problems).toEqual(["needs at least one source from an approved publisher."]);
  });

  it("never lets another view support an answer", () => {
    const problems = check({
      sources: [source("https://good.org/a"), source("https://skeptic.org/a")],
    });
    expect(problems[0]).toContain("can't support an answer");
  });

  it("keeps other views and other groups under Other perspectives", () => {
    for (const [name, url] of [
      ["Skeptic", "https://skeptic.org"],
      ["Group", "https://group.org"],
    ] as const) {
      expect(check({ resources: [resource(name, url, "objection")] })[0]).toContain("other_view");
      expect(check({ resources: [resource(name, url, "other_view")] })).toEqual([]);
    }
  });

  it("doesn't start an answer with a reference work", () => {
    expect(
      check({ resources: [resource("Lexicon", "https://lexicon.com", "start_here")] })[0],
    ).toContain("start_here");
  });

  it("checks that a resource is on its publisher's own site or channel", () => {
    expect(check({ resources: [resource("Good", "https://elsewhere.org")] })[0]).toContain(
      "own site",
    );
    const video = "https://www.youtube.com/watch?v=abc";
    expect(check({ resources: [resource("Good", video)] })).toEqual([]);
    expect(check({ resources: [resource("Lexicon", video)] })[0]).toContain("no YouTube channel");
  });

  it("lets a video from an approved channel support an answer when it is also a resource", () => {
    const video = "https://www.youtube.com/watch?v=abcdefghijk";
    expect(check({ sources: [source(video)], resources: [resource("Good", video)] })).toEqual([]);
    expect(check({ sources: [source(video)] })).toContain(
      `source ${video} is a video, so list it as a resource too.`,
    );
    // The video's publisher decides, as a web address would.
    expect(
      check({ sources: [source(video)], resources: [resource("Skeptic", video, "other_view")] }),
    ).toContain("Skeptic is an other_view publisher, so it can't support an answer.");
    expect(check({ sources: [source(video)], resources: [resource("Unknown", video)] })).toContain(
      'resource "r": "Unknown" isn\'t on the approved list.',
    );
  });

  it("limits a general publisher to its approved authors", () => {
    const book = resource("Books", "https://books.com/b");
    expect(check({ resources: [book] })[0]).toContain("only approved for A. Writer");
    expect(check({ resources: [{ ...book, creator: "A. Writer" }] })).toEqual([]);
  });
});

describe("publisherSchema", () => {
  it("needs a statement of faith for an approved publisher only", () => {
    const at = (kind: Publisher["kind"]) =>
      publisherSchema.safeParse({ ...publisher({ name: "X", kind }), statement: null }).success;
    expect(at("approved")).toBe(false);
    expect(at("reference")).toBe(true);
  });
});
