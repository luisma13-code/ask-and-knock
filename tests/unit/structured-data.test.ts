import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  answerStructuredData,
  breadcrumbStructuredData,
  siteStructuredData,
  toJsonLd,
} from "@/lib/structured-data";
import { getPublishedQuestionBySlug } from "@/server/services/questions";

describe("siteStructuredData", () => {
  const [organization, website] = siteStructuredData()["@graph"];

  it("names the organization and how to reach it, without a street address", () => {
    expect(organization).toMatchObject({
      "@type": "Organization",
      name: "Ask & Knock",
      url: "https://askandknock.com/",
      email: "hello@askandknock.com",
      logo: { url: "https://askandknock.com/apple-icon.png" },
    });
    expect(organization).not.toHaveProperty("address");
    expect(existsSync("src/app/apple-icon.png")).toBe(true);
  });

  it("describes the site without a search box, which Google no longer shows", () => {
    expect(website).toMatchObject({ "@type": "WebSite", url: "https://askandknock.com/" });
    expect(website).not.toHaveProperty("potentialAction");
  });
});

describe("answerStructuredData", () => {
  it("describes an answer as an article with its cited sources", async () => {
    for (const slug of ["does-god-exist", "why-did-jesus-have-to-die"]) {
      const q = (await getPublishedQuestionBySlug(slug))!;
      const data = answerStructuredData(q);
      expect(data).toMatchObject({
        "@type": "Article",
        headline: q.title,
        url: `https://askandknock.com/questions/${slug}`,
        dateModified: q.updatedAt,
      });
      expect(data.citation.map((c) => c.url)).toEqual(q.sources.map((s) => s.url));
      // Bold marks and link syntax belong to the page, not to the description.
      expect(data.description).not.toMatch(/\*\*|\]\(/);
    }
  });
});

describe("breadcrumbStructuredData", () => {
  it("lists the trail in order, with full addresses", () => {
    expect(
      breadcrumbStructuredData([
        { name: "Bible", path: "/bible" },
        { name: "John", path: "/bible/john" },
      ]),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Bible", item: "https://askandknock.com/bible" },
        {
          "@type": "ListItem",
          position: 2,
          name: "John",
          item: "https://askandknock.com/bible/john",
        },
      ],
    });
  });
});

describe("toJsonLd", () => {
  it("can't close the script tag early and still parses to the same data", () => {
    const data = { name: "</script><script>alert(1)</script>" };
    expect(toJsonLd(data)).not.toContain("<");
    expect(JSON.parse(toJsonLd(data))).toEqual(data);
  });
});
