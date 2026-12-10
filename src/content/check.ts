/**
 * Cross-file content rules that a schema alone can't express.
 * Pure function, so it is unit tested (tests/unit/content-check.test.ts) and
 * used by `npm run content:check`.
 *
 * Errors fail the check. Warnings flag content that later v1 phases will fill
 * in (sources, verses); `--strict` turns them into errors before launch.
 */
import { BIBLE_BOOKS, getBook } from "./bible-books";
import type { BookFile, PassageFile, QuestionFile } from "./schema";

export type ContentSet = {
  questions: QuestionFile[];
  passages: PassageFile[];
  books: BookFile[];
};

export type CheckResult = { errors: string[]; warnings: string[] };

const wordCount = (text: string) => text.trim().split(/\s+/).length;

export function checkContent({ questions, passages, books }: ContentSet): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const questionTitles = new Map(questions.map((q) => [q.slug, q.question]));
  const passageSlugs = new Set(passages.map((p) => p.slug));

  for (const q of questions) {
    const at = `questions/${q.slug}`;

    const starts = q.resources.filter((r) => r.role === "start_here").length;
    if (starts !== 1) errors.push(`${at}: needs exactly one start_here resource (has ${starts}).`);

    const resourceSlugs = q.resources.map((r) => r.slug);
    for (const dup of resourceSlugs.filter((s, i) => resourceSlugs.indexOf(s) !== i)) {
      errors.push(`${at}: resource "${dup}" is listed twice.`);
    }

    for (const r of q.related) {
      const title = questionTitles.get(r.slug);
      if (title === undefined) errors.push(`${at}: related question "${r.slug}" doesn't exist.`);
      else if (title !== r.title)
        errors.push(`${at}: related title for "${r.slug}" should be "${title}".`);
      if (r.slug === q.slug) errors.push(`${at}: lists itself as related.`);
    }

    for (const v of q.verses) {
      if (!passageSlugs.has(v.context_page_slug)) {
        errors.push(`${at}: ${v.reference} links to missing passage "${v.context_page_slug}".`);
      }
    }

    if (q.sources.length < 2) warnings.push(`${at}: has ${q.sources.length} sources (needs 2–3).`);
    if (q.verses.length < 2) warnings.push(`${at}: has ${q.verses.length} verses (needs 2–4).`);
    const words = wordCount(q.answer_summary);
    if (words < 80 || words > 170) warnings.push(`${at}: answer is ${words} words (aim 100–150).`);
  }

  for (const p of passages) {
    const at = `passages/${p.slug}`;
    if (p.verse_end < p.verse_start) errors.push(`${at}: verse_end is before verse_start.`);
    const numbers = p.passage_verses.map((v) => v.number);
    const expected = Array.from(
      { length: p.verse_end - p.verse_start + 1 },
      (_, i) => p.verse_start + i,
    );
    if (numbers.join() !== expected.join()) {
      errors.push(`${at}: passage_verses must be verses ${p.verse_start}–${p.verse_end} in order.`);
    }
    for (const f of p.focus_verses) {
      if (f < p.verse_start || f > p.verse_end) errors.push(`${at}: focus verse ${f} is outside.`);
    }
    checkNotes(at, p.study_notes, errors);
  }

  for (const b of books) {
    const at = `books/${b.slug}`;
    const known = getBook(b.slug);
    if (!known) errors.push(`${at}: isn't one of the 66 Bible books.`);
    else if (known.name !== b.name || known.testament !== b.testament) {
      errors.push(`${at}: name and testament should be "${known.name}" and "${known.testament}".`);
    }
    checkNotes(at, b.study_notes, errors);
  }
  const bookSlugs = new Set(books.map((b) => b.slug));
  const missingBooks = BIBLE_BOOKS.filter((b) => !bookSlugs.has(b.slug)).map((b) => b.name);
  if (missingBooks.length)
    warnings.push(`books: no study notes yet for ${missingBooks.join(", ")}.`);
  for (const p of passages) {
    if (!getBook(p.book)) errors.push(`passages/${p.slug}: unknown book "${p.book}".`);
  }

  return { errors, warnings };
}

function checkNotes(at: string, notes: { source_name: string }[], errors: string[]) {
  if (notes.length < 2 || notes.length > 3) {
    errors.push(`${at}: needs 2–3 study notes (has ${notes.length}).`);
  }
  const names = notes.map((n) => n.source_name);
  if (new Set(names).size !== names.length) {
    errors.push(`${at}: study notes must come from different sources.`);
  }
}
