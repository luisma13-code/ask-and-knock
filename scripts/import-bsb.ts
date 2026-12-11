/**
 * Imports the Berean Standard Bible (public domain since Apr 30, 2023) into
 * data/bible/bsb/<book>.json, one file per book.
 *
 *   npx tsx scripts/import-bsb.ts            # downloads the official text
 *   npx tsx scripts/import-bsb.ts bsb.txt    # or uses a copy you already have
 *
 * Source: https://bereanbible.com/bsb.txt (tab-separated "Book 1:1<TAB>text").
 * The output is data, not hand-edited content. Re-run this script to refresh it.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BIBLE_BOOKS } from "../src/content/bible-books";

const SOURCE_URL = "https://bereanbible.com/bsb.txt";

type Verse = { v: number; t: string };
export type BookData = {
  slug: string;
  name: string;
  translation: "BSB";
  source: string;
  chapters: Verse[][];
};

async function main() {
  const path = process.argv[2];
  const raw = path
    ? readFileSync(path, "utf8")
    : await fetch(SOURCE_URL).then((r) => {
        if (!r.ok) throw new Error(`Download failed: ${r.status}`);
        return r.text();
      });

  const byBook = new Map<string, Verse[][]>();
  let count = 0;
  for (const line of raw.replace(/^﻿/, "").split(/\r?\n/)) {
    const m = line.match(/^(.+) (\d+):(\d+)\t(.*)$/);
    if (!m) continue; // title, notice and header lines
    const [, bookName, chapter, verse, text] = m;
    const chapters = byBook.get(bookName) ?? [];
    const ch = Number(chapter);
    (chapters[ch - 1] ??= []).push({ v: Number(verse), t: text.trim() });
    byBook.set(bookName, chapters);
    count++;
  }

  const outDir = join(process.cwd(), "data", "bible", "bsb");
  mkdirSync(outDir, { recursive: true });
  for (const book of BIBLE_BOOKS) {
    const chapters = byBook.get(book.bsbName);
    if (!chapters) throw new Error(`"${book.bsbName}" not found in the BSB text.`);
    if (chapters.some((c) => !c?.length)) throw new Error(`${book.name} has a missing chapter.`);
    const data: BookData = {
      slug: book.slug,
      name: book.name,
      translation: "BSB",
      source: SOURCE_URL,
      chapters,
    };
    writeFileSync(join(outDir, `${book.slug}.json`), JSON.stringify(data));
  }
  // Verse counts per chapter, small enough to ship to the browser for the
  // lookup box's chapter and verse suggestions.
  const counts = Object.fromEntries(
    BIBLE_BOOKS.map((b) => [b.slug, byBook.get(b.bsbName)!.map((c) => c.length)]),
  );
  writeFileSync(
    join(process.cwd(), "src", "content", "verse-counts.json"),
    JSON.stringify(counts) + "\n",
  );
  if (byBook.size !== BIBLE_BOOKS.length) {
    throw new Error(`Expected ${BIBLE_BOOKS.length} books, found ${byBook.size}.`);
  }
  console.log(`Imported ${count} verses in ${byBook.size} books to data/bible/bsb/.`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
