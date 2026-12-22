import { CATEGORIES } from "@/content/categories";
import type { QuestionFile } from "@/content/schema";
import { parseAnswer, plainAnswer } from "@/lib/answer-text";
import { showsCrisisLine } from "@/lib/legal";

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

/**
 * Something an answer has several of. `key` finds the same item in the other version,
 * `label` is what the owner reads, and `fields` are the details an edit can change.
 */
type Item = { key: string; label: string; fields?: object };

const plain = (text: string): Item => ({ key: text, label: text });

/** In the order shown. The crisis line comes first because losing it matters most. */
const LISTS: { label: string; items: (q: QuestionFile) => Item[] }[] = [
  {
    label: "Crisis line",
    items: (q) => (showsCrisisLine(q) ? [plain("Crisis line under the answer")] : []),
  },
  { label: "Title", items: (q) => [plain(q.question)] },
  {
    label: "Links in the answer",
    items: (q) =>
      parseAnswer(q.answer_summary).flatMap((p) =>
        p.kind === "link" ? [plain(`“${p.text}” to ${p.href}`)] : [],
      ),
  },
  {
    label: "Bold in the answer",
    items: (q) =>
      parseAnswer(q.answer_summary).flatMap((p) =>
        p.kind === "strong" ? [plain(`“${p.text}”`)] : [],
      ),
  },
  { label: "Also asked", items: (q) => (q.also_asked ?? []).map(plain) },
  {
    label: "Verses",
    items: (q) => q.verses.map((v) => ({ key: v.reference, label: v.reference, fields: v })),
  },
  {
    label: "Hebrew and Greek notes",
    items: (q) =>
      (q.language_notes ?? []).map((n) => ({
        key: `${n.word} ${n.reference}`,
        label: `${n.transliteration}, ${n.reference}`,
        fields: n,
      })),
  },
  {
    label: "Sources",
    items: (q) => q.sources.map((s) => ({ key: s.url, label: `${s.name}: ${s.title}`, fields: s })),
  },
  { label: "Evidence from history", items: (q) => (q.evidence ?? []).map(plain) },
  {
    // By address, because an article and a video can have the same title.
    label: "Resources",
    items: (q) =>
      q.resources.map((r) => ({
        key: r.url,
        label: `${r.title} (${r.type}, ${r.organization})`,
        fields: r,
      })),
  },
  {
    label: "Related questions",
    items: (q) => q.related.map((r) => ({ key: r.slug, label: r.title, fields: r })),
  },
  {
    label: "Topic",
    items: (q) => CATEGORIES.filter((c) => c.slug === q.category).map((c) => plain(c.name)),
  },
  { label: "Seasons", items: (q) => (q.seasons ?? []).map(plain) },
];

/** The names of the details that differ, such as "summary" or "duration minutes". */
function changedFields(before: object = {}, after: object = {}): string[] {
  const a = new Map(Object.entries(before));
  const b = new Map(Object.entries(after));
  return [...new Set([...a.keys(), ...b.keys()])]
    .filter((name) => JSON.stringify(a.get(name)) !== JSON.stringify(b.get(name)))
    .map((name) => name.replaceAll("_", " "));
}

/** What a draft changes on the live answer: its wording, then what it adds, removes and edits. */
export function compareAnswers(live: QuestionFile, draft: QuestionFile) {
  return {
    wording: compareWords(plainAnswer(live.answer_summary), plainAnswer(draft.answer_summary)),
    lists: LISTS.map(({ label, items }) => {
      const before = new Map(items(live).map((x) => [x.key, x]));
      const after = new Map(items(draft).map((x) => [x.key, x]));
      return {
        label,
        added: [...after.values()].filter((x) => !before.has(x.key)).map((x) => x.label),
        removed: [...before.values()].filter((x) => !after.has(x.key)).map((x) => x.label),
        changed: [...after.values()].flatMap((x) => {
          const old = before.get(x.key);
          const names = old ? changedFields(old.fields, x.fields) : [];
          return names.length > 0 ? [`${x.label}: ${names.join(", ")}`] : [];
        }),
      };
    }).filter((l) => l.added.length + l.removed.length + l.changed.length > 0),
  };
}
