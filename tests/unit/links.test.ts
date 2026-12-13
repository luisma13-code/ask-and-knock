import { describe, expect, it } from "vitest";
import { checkTarget, classifyStatus, collectLinks } from "@/content/links";
import { readBooks, readEvidence, readPassages, readQuestions } from "@/server/content/files";

describe("collectLinks", () => {
  const set = {
    questions: readQuestions(),
    passages: readPassages(),
    books: readBooks(),
    evidence: readEvidence(),
  };
  const links = collectLinks(set);

  it("lists each URL once, with every file that uses it", () => {
    const urls = links.map((l) => l.url);
    expect(new Set(urls).size).toBe(urls.length);
    const shared = links.find((l) => l.usedIn.length > 1);
    expect(shared).toBeDefined();
  });

  it("includes language note sources", () => {
    const q = set.questions.find((x) => x.language_notes?.length)!;
    expect(links.some((l) => l.url === q.language_notes![0].source.url)).toBe(true);
  });

  it("includes evidence sources", () => {
    const [e] = set.evidence;
    expect(links.find((l) => l.url === e.sources[0].url)?.usedIn).toContain(`evidence/${e.slug}`);
  });

  it("includes question sources, resources and passage study notes", () => {
    const q = set.questions.find((x) => x.slug === "is-the-bible-reliable")!;
    const p = set.passages[0];
    for (const url of [q.sources[0].url, q.resources[0].url, p.study_notes[0].source_url]) {
      expect(links.some((l) => l.url === url)).toBe(true);
    }
  });
});

describe("checkTarget", () => {
  it("checks YouTube videos through oEmbed", () => {
    expect(checkTarget("https://www.youtube.com/watch?v=UogkhJRi9gY")).toBe(
      "https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DUogkhJRi9gY",
    );
  });

  it("leaves other URLs alone", () => {
    expect(checkTarget("https://www.str.org/w/is-the-bible-pro-slavery")).toBe(
      "https://www.str.org/w/is-the-bible-pro-slavery",
    );
  });
});

describe("classifyStatus", () => {
  it("treats success and redirects as ok", () => {
    expect(classifyStatus(200)).toBe("ok");
    expect(classifyStatus(301)).toBe("ok");
  });

  it("treats missing pages and network errors as broken", () => {
    expect(classifyStatus(404)).toBe("broken");
    expect(classifyStatus(500)).toBe("broken");
    expect(classifyStatus(null)).toBe("broken");
  });

  it("asks a person to check sites that block bots", () => {
    expect(classifyStatus(403)).toBe("unverified");
    expect(classifyStatus(429)).toBe("unverified");
  });

  it("treats a private YouTube video as broken", () => {
    expect(classifyStatus(401, true)).toBe("broken");
  });
});
