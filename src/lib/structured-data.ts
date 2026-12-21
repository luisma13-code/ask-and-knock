/**
 * Structured data (schema.org JSON-LD): a machine-readable description of the
 * site and its answers for search engines and AI assistants.
 * Pure module: unit tested in tests/unit/structured-data.test.ts.
 *
 * Only state what a visitor can also see on the page. Answers are described as
 * articles, not with FAQPage or QAPage, which are meant for other kinds of pages.
 */
import { shareDescription, SITE } from "./site";

const absolute = (path: string) => `${SITE.url}${path}`;

/** Ids let one block refer to a thing described in another block on the same page. */
const ORGANIZATION_ID = absolute("/#organization");
const WEBSITE_ID = absolute("/#website");

/**
 * Who runs the site, and the site itself. On every page. No SearchAction: Google
 * retired the sitelinks search box in 2024, and robots.txt keeps crawlers off /search.
 */
export function siteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE.name,
        url: absolute("/"),
        logo: {
          "@type": "ImageObject",
          url: absolute("/apple-icon.png"), // src/app/apple-icon.png
          width: 180,
          height: 180,
        },
        email: SITE.email,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE.name,
        url: absolute("/"),
        description: SITE.description,
        inLanguage: "en",
        publisher: { "@id": ORGANIZATION_ID },
      },
    ],
  };
}

/** A topic page: a collection of answers, listed in the order the page shows them. */
export function topicStructuredData(topic: {
  slug: string;
  name: string;
  intro: string;
  questions: { slug: string; title: string }[];
}) {
  const url = absolute(`/topics/${topic.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name: topic.name,
    description: topic.intro,
    url,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: topic.questions.length,
      itemListElement: topic.questions.map((q, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: q.title,
        url: absolute(`/questions/${q.slug}`),
      })),
    },
  };
}

type Answer = {
  slug: string;
  title: string;
  shortAnswer: string;
  categoryName: string | null;
  createdAt: string;
  updatedAt: string;
  sources: { name: string; title: string; url: string }[];
};

/** One question page, with the sources its answer cites. */
export function answerStructuredData(q: Answer) {
  const url = absolute(`/questions/${q.slug}`);
  const organization = {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE.name,
    url: absolute("/"),
  };
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: q.title,
    description: shareDescription(q.shortAnswer),
    url,
    mainEntityOfPage: url,
    ...(q.categoryName && { articleSection: q.categoryName }),
    inLanguage: "en",
    // dateCreated, not datePublished: some answers were written before the site went online.
    dateCreated: q.createdAt,
    dateModified: q.updatedAt,
    author: organization,
    publisher: organization,
    isPartOf: { "@id": WEBSITE_ID },
    citation: q.sources.map((s) => ({
      "@type": "CreativeWork",
      name: s.title,
      url: s.url,
      publisher: { "@type": "Organization", name: s.name },
    })),
  };
}

/**
 * The trail of links above a page's title, so search results can show it
 * (Ask & Knock › Bible › John) instead of the address. Pass what the page shows.
 */
export function breadcrumbStructuredData(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

/** JSON for a script tag. Escapes "<" so no text in it can close the tag early. */
export function toJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
