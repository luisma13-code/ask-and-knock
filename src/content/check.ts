/**
 * Cross-file content rules that a schema alone can't express.
 * Pure function, so it is unit tested (tests/unit/content-check.test.ts) and
 * used by `npm run content:check`.
 *
 * Errors fail the check. Warnings flag content that later v1 phases will fill
 * in (sources, verses); `--strict` turns them into errors before launch.
 */
import { parseAnswer, plainAnswer } from "@/lib/answer-text";
import { parseReference } from "@/lib/bible-reference";
import { BIBLE_BOOKS, getBook } from "./bible-books";
import { checkEvidencePublishers, checkPublishers } from "./publishers";
import type { BookFile, EvidenceFile, PassageFile, Publisher, QuestionFile } from "./schema";

export type ContentSet = {
  questions: QuestionFile[];
  passages: PassageFile[];
  books: BookFile[];
  /** Optional so tests of other rules can leave it out. */
  evidence?: EvidenceFile[];
};

export type CheckResult = { errors: string[]; warnings: string[] };

/** Returns the exact BSB text of verses from–to in one chapter, or null if out of range. */
export type BibleText = (book: string, chapter: number, from: number, to?: number) => string | null;

/**
 * Phrases that lean on how many people agree, or speak of Christians as "those
 * people", instead of pointing to Scripture, the evidence or a named person.
 */
const VAGUE_AUTHORITY =
  /\b(most|many|some|nearly all|faithful) (christians|believers|scholars|historians)\b|\bchristians (believe|argue|say|think)\b|\bfor christians\b|\bchristianity (says|claims|teaches)\b|\bchristian beliefs?\b/i;

/** A find can fit or confirm a detail. It can't prove the Bible, so a card never says so. */
const PROOF = /\bpro(?:ve|ves|ved|ving|of)\b/i;

/** More bold than this and nothing stands out. */
const MAX_BOLD = 2;

const wordCount = (text: string) => text.trim().split(/\s+/).length;

/**
 * `bible` is optional so the rules can be unit tested without the Bible data;
 * `npm run content:check` always passes it, so verse text is always checked there.
 * The same goes for `publishers`, the approved-source list.
 */
export function checkContent(
  { questions, passages, books, evidence = [] }: ContentSet,
  bible?: BibleText,
  publishers?: Publisher[],
): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const questionTitles = new Map(questions.map((q) => [q.slug, q.question]));
  const passagesBySlug = new Map(passages.map((p) => [p.slug, p]));

  const evidenceSlugs = new Set(evidence.map((e) => e.slug));
  for (const e of evidence) {
    const at = `evidence/${e.slug}`;
    checkReview(at, e, errors);
    if (PROOF.test(e.shows)) {
      errors.push(`${at}: say what the find "fits" or "confirms", not what it proves.`);
    }
    const vague = `${e.shows} ${e.does_not_show}`.match(VAGUE_AUTHORITY);
    if (vague) errors.push(`${at}: "${vague[0]}" rests on numbers. Name the source or the study.`);
    if (publishers) {
      for (const problem of checkEvidencePublishers(e, publishers))
        errors.push(`${at}: ${problem}`);
    }
  }

  for (const q of questions) {
    const at = `questions/${q.slug}`;
    checkReview(at, q, errors);
    checkEvidenceSlugs(at, q.evidence, evidenceSlugs, errors);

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
      const ref = parseReference(v.reference);
      if (!ref || ref.verse === null) {
        errors.push(`${at}: can't read the reference "${v.reference}" (use e.g. John 3:16-17).`);
        continue;
      }
      const from = ref.verse;
      const to = ref.verseEnd ?? from;
      if (bible) {
        const expected = bible(ref.book.slug, ref.chapter, from, to);
        if (expected === null) errors.push(`${at}: ${v.reference} doesn't exist in the BSB.`);
        else if (expected !== v.text.trim()) {
          errors.push(
            `${at}: ${v.reference} text doesn't match the BSB. It should be:\n    ${expected}`,
          );
        }
      }
      const passage = passagesBySlug.get(v.context_page_slug);
      if (!passage) {
        errors.push(`${at}: ${v.reference} links to missing passage "${v.context_page_slug}".`);
      } else if (
        passage.book !== ref.book.slug ||
        passage.chapter !== ref.chapter ||
        from < passage.verse_start ||
        to > passage.verse_end
      ) {
        errors.push(`${at}: ${v.reference} isn't inside passage "${passage.slug}".`);
      }
    }

    for (const n of q.language_notes ?? []) {
      const ref = parseReference(n.reference);
      if (!ref || ref.verse === null) {
        errors.push(`${at}: can't read the language note reference "${n.reference}".`);
      } else if (bible && bible(ref.book.slug, ref.chapter, ref.verse) === null) {
        errors.push(`${at}: language note reference ${n.reference} doesn't exist in the BSB.`);
      }
      // The Old Testament is Hebrew with some Aramaic; the New Testament is Greek.
      if (ref && (ref.book.testament === "new") !== (n.language === "greek")) {
        errors.push(`${at}: "${n.transliteration}" is ${n.language} but cites ${n.reference}.`);
      }
    }

    const answer = plainAnswer(q.answer_summary);
    const parts = parseAnswer(q.answer_summary);
    if (/\*\*|\]\(/.test(answer)) {
      errors.push(
        `${at}: the answer has a bold mark or link that isn't closed or isn't a site path.`,
      );
    }
    if (parts.filter((p) => p.kind === "strong").length > MAX_BOLD) {
      errors.push(`${at}: bold at most ${MAX_BOLD} key ideas in the answer.`);
    }
    const box = q.tests_box;
    const boxTexts = box ? [box.intro ?? "", ...box.tests.flatMap((t) => t.points)] : [];
    for (const part of [...parts, ...boxTexts.flatMap(parseAnswer)]) {
      if (part.kind !== "link") continue;
      const [, section, slug] = /^\/(questions|passages)\/([a-z0-9-]+)$/.exec(part.href) ?? [];
      const exists = section === "questions" ? questionTitles.has(slug) : passagesBySlug.has(slug);
      if (!section || !exists) {
        errors.push(
          `${at}: the answer links to "${part.href}", which isn't a question or passage.`,
        );
      } else if (section === "questions" && slug === q.slug) {
        errors.push(`${at}: the answer links to itself.`);
      }
    }

    const vague = answer.match(VAGUE_AUTHORITY);
    if (vague) {
      errors.push(
        `${at}: "${vague[0]}" rests on numbers or on "what Christians think". Say what the Bible teaches, give the evidence, or name who holds the view.`,
      );
    }

    const boxWords = [
      box?.title ?? "",
      ...boxTexts.map(plainAnswer),
      ...(box?.tests.map((t) => t.name) ?? []),
      ...(box?.tables?.flatMap((t) => [t.title, ...t.columns, ...t.rows.flat(), t.note ?? ""]) ??
        []),
    ].join(" ");
    if (/\*\*|\]\(/.test(boxWords)) {
      errors.push(`${at}: the tests box has a bold mark or link that isn't closed.`);
    }
    const vagueInBox = boxWords.match(VAGUE_AUTHORITY);
    if (vagueInBox) {
      errors.push(`${at}: "${vagueInBox[0]}" in the tests box rests on numbers. Name the source.`);
    }

    if (publishers) {
      for (const problem of checkPublishers(q, publishers)) errors.push(`${at}: ${problem}`);
    }

    if (q.sources.length < 2) warnings.push(`${at}: has ${q.sources.length} sources (needs 2–3).`);
    if (q.verses.length < 2) warnings.push(`${at}: has ${q.verses.length} verses (needs 2–4).`);
    const words = wordCount(answer);
    if (words < 80 || words > 200) warnings.push(`${at}: answer is ${words} words (aim 100–200).`);
  }

  for (const p of passages) {
    const at = `passages/${p.slug}`;
    checkReview(at, p, errors);
    checkEvidenceSlugs(at, p.evidence, evidenceSlugs, errors);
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
    if (bible) {
      for (const v of p.passage_verses) {
        const expected = bible(p.book, p.chapter, v.number);
        if (expected === null) errors.push(`${at}: verse ${v.number} doesn't exist in the BSB.`);
        else if (expected !== v.text.trim()) {
          errors.push(
            `${at}: verse ${v.number} doesn't match the BSB. It should be:\n    ${expected}`,
          );
        }
      }
    }
    checkNotes(at, p.study_notes, errors);
  }

  for (const b of books) {
    const at = `books/${b.slug}`;
    checkReview(at, b, errors);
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

function checkEvidenceSlugs(
  at: string,
  slugs: string[] | undefined,
  known: Set<string>,
  errors: string[],
) {
  for (const [i, slug] of (slugs ?? []).entries()) {
    if (!known.has(slug)) errors.push(`${at}: evidence "${slug}" doesn't exist.`);
    else if (slugs!.indexOf(slug) !== i) errors.push(`${at}: evidence "${slug}" is listed twice.`);
  }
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

/** A review is all or nothing: a name needs a church or ministry and a date, and vice versa. */
function checkReview(
  at: string,
  file: Pick<
    QuestionFile,
    "reviewed_by" | "reviewer_title" | "reviewer_organization" | "reviewed_at"
  >,
  errors: string[],
) {
  const organization = file.reviewer_organization?.trim();
  if (file.reviewed_by.trim()) {
    if (!organization) errors.push(`${at}: reviewed_by is set, so add reviewer_organization.`);
    if (!file.reviewed_at) errors.push(`${at}: reviewed_by is set, so add reviewed_at.`);
  } else if (organization || file.reviewer_title?.trim() || file.reviewed_at) {
    errors.push(`${at}: has review details but reviewed_by is empty.`);
  }
}
