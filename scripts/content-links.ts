/**
 * npm run content:links
 *
 * Requests every external URL in /content and reports any that are broken.
 * Run it before each deploy. It needs the network, so it isn't part of CI.
 *
 * - "broken" (404, 410, 5xx, network error) fails the run.
 * - "unverified" (401/403/429: the site blocks bots) is listed for a person to
 *   open in a browser, but doesn't fail the run.
 *
 * Each video must also be on its publisher's official channel, as listed in
 * the publisher list (the database's when .env.database.local has its settings,
 * otherwise content/sources.yaml).
 *
 * Requests to the same site run one at a time with a short pause, because some
 * sites (Got Questions, for example) refuse bursts of requests.
 */
import { config } from "dotenv";
import { isYouTube } from "../src/content/publishers";
import { checkTarget, classifyStatus, collectLinks, type LinkStatus } from "../src/content/links";
import { readBooks, readEvidence, readPassages, readQuestions } from "../src/server/content/files";
import { loadPublishers } from "../src/server/content/publisher-list";

config({ path: ".env.database.local", quiet: true });

const TIMEOUT_MS = 15_000;
const PAUSE_MS = 400;
const USER_AGENT = "Mozilla/5.0 (compatible; content-link-check)";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Fetches a URL, retrying once on a network error or 5xx. Returns the status, or null. */
async function fetchStatus(url: string): Promise<number | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: "follow",
        headers: { "user-agent": USER_AGENT },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      await res.body?.cancel();
      if (res.status < 500 || attempt === 1) return res.status;
    } catch {
      if (attempt === 1) return null;
    }
    await sleep(2000);
  }
  return null;
}

/** Videos whose YouTube channel isn't one the publisher has listed. */
async function findWrongChannels(): Promise<string[]> {
  const channels = new Map((await loadPublishers()).map((p) => [p.name, p.channels ?? []]));
  const videos = new Map<string, { organization: string; usedIn: string }>();
  for (const q of readQuestions()) {
    for (const r of q.resources) {
      if (isYouTube(r.url)) videos.set(r.url, { organization: r.organization, usedIn: q.slug });
    }
  }
  const wrong: string[] = [];
  for (const [url, { organization, usedIn }] of videos) {
    try {
      const res = await fetch(checkTarget(url), { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) continue; // already reported as a broken link
      const { author_url } = (await res.json()) as { author_url: string };
      const handle = decodeURIComponent(author_url.split("/").pop() ?? "").toLowerCase();
      const listed = (channels.get(organization) ?? []).map((c) => c.toLowerCase());
      if (!listed.includes(handle))
        wrong.push(`${url} is on ${handle}, not ${organization}'s channel (${usedIn})`);
    } catch {
      wrong.push(`${url}: couldn't read its channel (${usedIn})`);
    }
  }
  return wrong;
}

async function main() {
  const links = collectLinks({
    questions: readQuestions(),
    passages: readPassages(),
    books: readBooks(),
    evidence: readEvidence(),
  });

  // Group by host so each site gets one request at a time, while sites run in parallel.
  const byHost = new Map<string, typeof links>();
  for (const link of links) {
    const host = new URL(checkTarget(link.url)).host;
    byHost.set(host, [...(byHost.get(host) ?? []), link]);
  }

  const results: { url: string; usedIn: string[]; status: number | null; verdict: LinkStatus }[] =
    [];
  await Promise.all(
    [...byHost.values()].map(async (group) => {
      for (const link of group) {
        const target = checkTarget(link.url);
        const status = await fetchStatus(target);
        results.push({ ...link, status, verdict: classifyStatus(status, target !== link.url) });
        await sleep(PAUSE_MS);
      }
    }),
  );

  const show = (verdict: LinkStatus, label: string) => {
    for (const r of results.filter((x) => x.verdict === verdict)) {
      console.log(
        `${label} ${r.status ?? "no response"}  ${r.url}\n    used in: ${r.usedIn.join(", ")}`,
      );
    }
  };
  show("broken", "broken:");
  show("unverified", "check by hand:");

  const count = (v: LinkStatus) => results.filter((r) => r.verdict === v).length;
  console.log(
    `\nChecked ${results.length} links on ${byHost.size} sites: ${count("ok")} ok, ` +
      `${count("broken")} broken, ${count("unverified")} to check by hand.`,
  );

  const wrongChannels = await findWrongChannels();
  for (const w of wrongChannels) console.log(`wrong channel: ${w}`);
  if (count("broken") > 0 || wrongChannels.length > 0) process.exitCode = 1;
}

void main();
