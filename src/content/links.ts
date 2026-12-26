/**
 * Helpers for `npm run content:links`, which checks that every external URL in
 * /content still works. The network calls live in scripts/content-links.ts;
 * everything here is pure so it can be unit tested (tests/unit/links.test.ts).
 */
import type { ContentSet } from "./check";

/** One external URL and every place in /content that uses it. */
export type LinkUse = { url: string; usedIn: string[] };

/**
 * Collects every external URL (sources, resources, notes) and where it is
 * used, so each URL is fetched only once even when many files cite it.
 */
export function collectLinks(set: ContentSet): LinkUse[] {
  const uses = new Map<string, string[]>();
  const add = (url: string, where: string) => {
    const list = uses.get(url) ?? [];
    if (!list.includes(where)) list.push(where);
    uses.set(url, list);
  };

  for (const q of set.questions) {
    const where = `questions/${q.slug}`;
    for (const s of [...q.sources, ...(q.tests_box?.sources ?? [])]) add(s.url, where);
    for (const n of q.language_notes ?? []) add(n.source.url, where);
    for (const r of q.resources) add(r.url, where);
  }
  for (const p of set.passages) {
    for (const n of p.study_notes) add(n.source_url, `passages/${p.slug}`);
  }
  for (const b of set.books) {
    for (const n of b.study_notes) add(n.source_url, `books/${b.slug}`);
  }

  for (const e of set.evidence ?? []) {
    for (const s of e.sources) add(s.url, `evidence/${e.slug}`);
  }

  return [...uses]
    .map(([url, usedIn]) => ({ url, usedIn }))
    .sort((a, b) => a.url.localeCompare(b.url));
}

const YOUTUBE_ID = /^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/;

/**
 * The URL to request when checking a link. A YouTube watch page returns 200
 * even for a deleted video, so we ask YouTube's oEmbed endpoint instead, which
 * returns 404 (or 401 for a private video) when the video is gone.
 */
export function checkTarget(url: string): string {
  const id = url.match(YOUTUBE_ID)?.[1];
  if (!id) return url;
  return `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
}

export type LinkStatus = "ok" | "broken" | "unverified";

/**
 * Turns an HTTP status (or null for a network error) into a verdict.
 * 401/403/429 usually mean the site blocks automated checks, not that the page
 * is gone, so they are reported for a person to open rather than as failures.
 */
export function classifyStatus(status: number | null, isYouTube = false): LinkStatus {
  if (status === null) return "broken";
  if (status >= 200 && status < 400) return "ok";
  // For oEmbed, 401 means the video is private or embedding is off: treat as broken.
  if (isYouTube && status === 401) return "broken";
  if (status === 401 || status === 403 || status === 429) return "unverified";
  return "broken";
}
