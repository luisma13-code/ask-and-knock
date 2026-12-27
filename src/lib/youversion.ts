/**
 * Pure helpers for YouVersion links and passage ids. No network and no key here;
 * the API calls are in src/server/services/translations.ts.
 */
import { BIBLE_BOOKS } from "@/content/bible-books";

/** USFM book codes, in the same order as BIBLE_BOOKS. https://developers.youversion.com/usfm-reference */
const USFM = (
  "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG " +
  "ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL " +
  "MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE " +
  "1JN 2JN 3JN JUD REV"
).split(" ");

export function usfmCode(bookSlug: string): string {
  const code = USFM[BIBLE_BOOKS.findIndex((b) => b.slug === bookSlug)];
  if (!code) throw new Error(`Unknown Bible book: ${bookSlug}`);
  return code;
}

/** "MAT.7.7-11", or "MAT.7.7" for one verse. */
export function passageId(bookSlug: string, chapter: number, from: number, to = from): string {
  return `${usfmCode(bookSlug)}.${chapter}.${from}${to > from ? `-${to}` : ""}`;
}

/** Groups verse numbers into unbroken runs: [1, 14, 15] → [[1, 1], [14, 15]]. */
export function verseRuns(verses: readonly number[]): [from: number, to: number][] {
  const runs: [number, number][] = [];
  for (const v of [...verses].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last && v === last[1] + 1) last[1] = v;
    else runs.push([v, v]);
  }
  return runs;
}

/** YouVersion's number for the translation this site uses. */
export const BSB_ID = 3034;

/**
 * Translations we ask the API for, in display order. ESV, KJV and NLT aren't
 * offered through the API (checked December 2026), so they are links only.
 * https://platform.youversion.com/content-library/bibles
 */
export const COMPARED_VERSIONS = [
  { id: 111, label: "NIV", name: "New International Version" },
  { id: 2692, label: "NASB", name: "New American Standard Bible 2020" },
  { id: 1588, label: "AMP", name: "Amplified Bible" },
  { id: 12, label: "ASV", name: "American Standard Version" },
] as const;

/** Translations offered as links on every passage page. */
export const LINKED_VERSIONS = [
  { id: 111, label: "NIV" },
  { id: 59, label: "ESV" },
  { id: 1, label: "KJV" },
  { id: 116, label: "NLT" },
  { id: 2692, label: "NASB" },
] as const;

export const readUrl = (versionId: number, passage: string) =>
  `https://www.bible.com/bible/${versionId}/${passage}`;

export const compareUrl = (passage: string) => `https://www.bible.com/bible/compare/${passage}`;

/** YouVersion shows a not found page for a range longer than this (checked December 2026). */
export const MAX_COMPARED_VERSES = 50;

/**
 * Links to YouVersion's compare page that together cover a whole chapter. It
 * needs a verse range ("JHN.3.1-36"; a bare "JHN.3" gives an error page) of at
 * most 50 verses, so a longer chapter gets one link per part.
 */
export function chapterCompareLinks(bookSlug: string, chapter: number, lastVerse: number) {
  const links: { from: number; to: number; url: string }[] = [];
  for (let from = 1; from <= lastVerse; from += MAX_COMPARED_VERSES) {
    const to = Math.min(from + MAX_COMPARED_VERSES - 1, lastVerse);
    links.push({ from, to, url: compareUrl(passageId(bookSlug, chapter, from, to)) });
  }
  return links;
}

/** What /api/translations/[slug] returns. */
export type Translation = {
  id: number;
  label: string;
  name: string;
  /** One entry per unbroken run of verses. */
  passages: { verses: string; text: string }[];
  /** The publisher's copyright notice. Must be shown with the text. */
  attribution: string;
};
