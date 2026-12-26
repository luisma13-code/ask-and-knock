/**
 * Rules for which publishers the site may link to. The list itself is in the
 * database (content/sources.yaml holds a copy). Pure module: no file system access here.
 */
import type { EvidenceFile, Publisher, QuestionFile } from "./schema";

/** True when a URL is on a site or one of its subdomains. */
function isOnSite(url: string, site: string) {
  const host = new URL(url).hostname;
  return host === site || host.endsWith(`.${site}`);
}

export const isYouTube = (url: string) => isOnSite(url, "youtube.com") || isOnSite(url, "youtu.be");

/** The listed publishers whose own website this URL is on. */
const bySite = (publishers: Publisher[], url: string) =>
  publishers.filter((p) => p.sites.some((s) => isOnSite(url, s)));

/** True when a URL is on a listed museum's site. Evidence cards explain why we link there. */
export const isMuseum = (url: string, publishers: Publisher[]) =>
  bySite(publishers, url).some((p) => p.kind === "museum");

const EVIDENCE_SOURCE_KINDS: Publisher["kind"][] = ["approved", "reference", "museum"];

/** Problems with the publishers one find cites. Museums are allowed here and nowhere else. */
export function checkEvidencePublishers(
  e: Pick<EvidenceFile, "sources">,
  publishers: Publisher[],
): string[] {
  return e.sources
    .filter((s) => {
      const [publisher] = bySite(publishers, s.url);
      return !publisher || !EVIDENCE_SOURCE_KINDS.includes(publisher.kind);
    })
    .map((s) => `source ${s.url} isn't approved, a reference or a museum.`);
}

/** Problems with the publishers one question uses. Empty means every one is allowed. */
export function checkPublishers(
  q: Pick<QuestionFile, "sources" | "resources" | "language_notes" | "tests_box">,
  publishers: Publisher[],
): string[] {
  const problems: string[] = [];

  // Sources under the answer are matched by web address, since their names also credit an author.
  // A video's address doesn't say whose it is, so it must also be a resource, whose
  // organization names the publisher (and `npm run content:links` checks the channel).
  let approved = 0;
  for (const s of q.sources) {
    let publisher: Publisher | undefined;
    if (isYouTube(s.url)) {
      const resource = q.resources.find((r) => r.url === s.url);
      if (!resource) {
        problems.push(`source ${s.url} is a video, so list it as a resource too.`);
        continue;
      }
      // An unknown organization is reported with the resource below.
      publisher = publishers.find((p) => p.name === resource.organization);
      if (!publisher) continue;
    } else {
      [publisher] = bySite(publishers, s.url);
    }
    if (!publisher) problems.push(`source ${s.url} isn't from a publisher on the approved list.`);
    else if (publisher.kind === "other_view")
      problems.push(`${publisher.name} is an other_view publisher, so it can't support an answer.`);
    else if (publisher.kind === "museum")
      problems.push(`${publisher.name} is a museum, so it can only be cited on an evidence card.`);
    else if (publisher.kind === "approved") approved++;
  }
  if (q.sources.length > 0 && approved === 0)
    problems.push("needs at least one source from an approved publisher.");

  for (const n of q.language_notes ?? []) {
    const [publisher] = bySite(publishers, n.source.url);
    if (publisher?.kind !== "approved" && publisher?.kind !== "reference")
      problems.push(`language note source ${n.source.url} isn't approved or a reference.`);
  }

  for (const s of q.tests_box?.sources ?? []) {
    const [publisher] = bySite(publishers, s.url);
    if (publisher?.kind !== "approved" && publisher?.kind !== "reference")
      problems.push(`tests box source ${s.url} isn't approved or a reference.`);
  }

  for (const r of q.resources) {
    const at = `resource "${r.slug}"`;
    const publisher = publishers.find((p) => p.name === r.organization);
    if (!publisher) {
      problems.push(`${at}: "${r.organization}" isn't on the approved list.`);
      continue;
    }
    if (publisher.kind === "museum") {
      problems.push(`${at}: ${publisher.name} is a museum, so it can't be a resource.`);
      continue;
    }
    // Video links only name the video; `npm run content:links` checks the channel.
    if (isYouTube(r.url)) {
      if (!publisher.channels?.length)
        problems.push(`${at}: ${publisher.name} has no YouTube channel listed.`);
    } else if (!bySite([publisher], r.url).length) {
      problems.push(`${at}: ${r.url} isn't on ${publisher.name}'s own site.`);
    }
    if (publisher.authors && !publisher.authors.includes(r.creator ?? ""))
      problems.push(
        `${at}: ${publisher.name} is only approved for ${publisher.authors.join(", ")}.`,
      );
    if (publisher.kind === "own_teaching" || publisher.kind === "other_view") {
      if (r.role !== "other_view")
        problems.push(`${at}: ${publisher.name} may only appear as an other_view resource.`);
    } else if (publisher.kind === "reference" && r.role === "start_here") {
      problems.push(`${at}: start_here must come from an approved publisher.`);
    }
  }
  return problems;
}
