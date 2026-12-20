import "server-only";
import { z } from "zod";
import { COMPARED_VERSIONS, passageId, type Translation, verseRuns } from "@/lib/youversion";
import { getPassageOnRequest } from "@/server/content/source";

/**
 * Other translations of a passage's key verses, from the YouVersion Platform API.
 *
 * Publishers license this text for display only. We never save it in the repo
 * or the build: it is fetched when a visitor asks, and may be reused only for
 * as long as YouVersion's Cache-Control header allows.
 * https://developers.youversion.com/guides/caching
 */
const API = "https://api.youversion.com/v1";
const TIMEOUT_MS = 6_000;

const Bible = z.object({
  id: z.number(),
  copyright: z.string().nullish(),
  promotional_content: z.string().nullish(),
});
const BibleList = z.object({ data: z.array(Bible) });
const Passage = z.object({ content: z.string() });

const appKey = () => process.env.YVP_APP_KEY?.trim() || null;

/** Without a key the passage pages show links to YouVersion instead. */
export const canCompareTranslations = () => appKey() !== null;

/** Seconds a response may be shared and reused, by its own headers. 0 means don't reuse it. */
export function sharedMaxAge(headers: Headers): number {
  const cc = headers.get("cache-control")?.toLowerCase() ?? "";
  if (/no-store|no-cache|private/.test(cc)) return 0;
  const maxAge = Number(/(?:^|[\s,])max-age=(\d+)/.exec(cc)?.[1] ?? 0);
  return Math.max(0, maxAge - Number(headers.get("age") ?? 0));
}

async function get<T>(path: string, schema: z.ZodType<T>, key: string) {
  const res = await fetch(`${API}${path}`, {
    headers: { "X-YVP-App-Key": key },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store", // our own route's Cache-Control handles reuse
  });
  if (!res.ok) throw new Error(`YouVersion answered ${res.status}`);
  return { data: schema.parse(await res.json()), maxAge: sharedMaxAge(res.headers) };
}

/**
 * Null when there is no key or no such passage. Throws when YouVersion can't be
 * reached. Translations the key isn't licensed for are left out.
 */
export async function getTranslations(
  slug: string,
): Promise<{ translations: Translation[]; maxAge: number } | null> {
  const key = appKey();
  // Only passages on this site, so the route can't be used to read whole Bibles.
  const p = key ? await getPassageOnRequest(slug) : null;
  if (!key || !p) return null;

  // One call lists the translations this key may use, with their copyright notices.
  const list = await get("/bibles?language_ranges[]=en&page_size=99", BibleList, key);
  const bibles = new Map(list.data.data.map((b) => [b.id, b]));
  const runs = verseRuns(p.focus_verses);

  const results = await Promise.allSettled(
    COMPARED_VERSIONS.flatMap((version) => {
      const bible = bibles.get(version.id);
      const attribution = bible?.copyright?.trim() || bible?.promotional_content?.trim();
      // The license requires the notice, so without one the text isn't shown.
      return attribution ? [{ ...version, attribution }] : [];
    }).map(async (version) => {
      const parts = await Promise.all(
        runs.map(([from, to]) =>
          get(
            `/bibles/${version.id}/passages/${passageId(p.book, p.chapter, from, to)}?format=text`,
            Passage,
            key,
          ),
        ),
      );
      const translation: Translation = {
        ...version,
        passages: parts.map((part, i) => ({
          verses: runs[i][0] === runs[i][1] ? `${runs[i][0]}` : `${runs[i][0]}–${runs[i][1]}`,
          text: part.data.content.trim(),
        })),
      };
      return { translation, maxAge: Math.min(...parts.map((part) => part.maxAge)) };
    }),
  );

  const loaded = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  if (loaded.length === 0) throw new Error("No translation could be loaded");
  // If one translation failed, don't keep the incomplete answer.
  const complete = loaded.length === results.length;
  return {
    translations: loaded.map((l) => l.translation),
    maxAge: complete ? Math.min(list.maxAge, ...loaded.map((l) => l.maxAge)) : 0,
  };
}
