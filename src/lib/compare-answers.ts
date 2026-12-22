import type { QuestionFile } from "@/content/schema";
import { plainAnswer } from "@/lib/answer-text";

/** A run of words, and whether the other version lacks it. */
export type ComparedPart = { text: string; changed: boolean };

/** Splits two texts into runs of words that both have and runs that only one has. */
export function compareWords(before: string, after: string) {
  const a = before.split(/\s+/).filter(Boolean);
  const b = after.split(/\s+/).filter(Boolean);
  // common[i][j]: how many words a from i on and b from j on share, in order.
  const common = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] =
        a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }

  const result: { before: ComparedPart[]; after: ComparedPart[] } = { before: [], after: [] };
  const add = (parts: ComparedPart[], word: string, changed: boolean) => {
    const last = parts.at(-1);
    if (last?.changed === changed) last.text += ` ${word}`;
    else parts.push({ text: word, changed });
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      add(result.before, a[i++], false);
      add(result.after, b[j++], false);
    } else if (j === b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) {
      add(result.before, a[i++], true);
    } else {
      add(result.after, b[j++], true);
    }
  }
  return result;
}

const LISTS: { label: string; items: (q: QuestionFile) => string[] }[] = [
  { label: "Title", items: (q) => [q.question] },
  { label: "Also asked", items: (q) => q.also_asked ?? [] },
  { label: "Verses", items: (q) => q.verses.map((v) => v.reference) },
  { label: "Sources", items: (q) => q.sources.map((s) => `${s.name}: ${s.title}`) },
  { label: "Evidence from history", items: (q) => q.evidence ?? [] },
  { label: "Resources", items: (q) => q.resources.map((r) => r.title) },
  { label: "Related questions", items: (q) => q.related.map((r) => r.title) },
];

/** What a draft changes on the live answer: its wording, then what it adds and removes. */
export function compareAnswers(live: QuestionFile, draft: QuestionFile) {
  return {
    wording: compareWords(plainAnswer(live.answer_summary), plainAnswer(draft.answer_summary)),
    lists: LISTS.map(({ label, items }) => {
      const before = items(live);
      const after = items(draft);
      return {
        label,
        added: after.filter((x) => !before.includes(x)),
        removed: before.filter((x) => !after.includes(x)),
      };
    }).filter((l) => l.added.length + l.removed.length > 0),
  };
}
