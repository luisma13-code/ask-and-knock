/** Topic pages (/topics/[slug]), run against the real files in /content. */
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/content/categories";
import { topicStructuredData } from "@/lib/structured-data";
import { getSitemapEntries } from "@/server/services/sitemap";
import { getTopic, listTopics } from "@/server/services/topics";

describe("topics", () => {
  it("has a short intro for every topic, short enough for a search description", () => {
    for (const c of CATEGORIES) {
      expect(c.intro.length, c.slug).toBeGreaterThan(60);
      expect(c.intro.length, c.slug).toBeLessThanOrEqual(170);
    }
  });

  it("lists a topic's questions alphabetically, each with the start of its answer", async () => {
    const topic = (await getTopic("gods-existence"))!;
    expect(topic.name).toBe("God’s existence");
    const titles = topic.questions.map((q) => q.title);
    expect(titles).toContain("Does God exist?");
    expect(titles).toEqual(titles.toSorted((a, b) => a.localeCompare(b)));
    for (const q of topic.questions) {
      expect(q.teaser.length).toBeGreaterThan(20);
      // Bold marks and link syntax belong to the answer page, not to this list.
      expect(q.teaser).not.toMatch(/\*\*|\]\(/);
    }
  });

  it("has no page for an unknown topic", async () => {
    expect(await getTopic("not-a-topic")).toBeNull();
  });

  it("counts every published question once", async () => {
    const topics = await listTopics();
    expect(topics.map((t) => t.slug)).toEqual(CATEGORIES.map((c) => c.slug));
    expect(topics.every((t) => t.count > 0)).toBe(true);
  });

  it("puts every topic with questions in the sitemap", async () => {
    const { topics } = await getSitemapEntries();
    expect(topics).toEqual(CATEGORIES.map((c) => c.slug));
  });

  it("describes a topic as a collection of answers", async () => {
    const topic = (await getTopic("science-and-faith"))!;
    const data = topicStructuredData(topic);
    expect(data).toMatchObject({
      "@type": "CollectionPage",
      url: "https://askandknock.com/topics/science-and-faith",
      mainEntity: { "@type": "ItemList", numberOfItems: topic.questions.length },
    });
    expect(data.mainEntity.itemListElement[0]).toMatchObject({
      position: 1,
      url: `https://askandknock.com/questions/${topic.questions[0].slug}`,
    });
  });
});
