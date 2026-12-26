import { CATEGORIES } from "@/content/categories";
import type { QuestionFile } from "@/content/schema";
import { type AnswerPart, parseAnswer, plainAnswer } from "@/lib/answer-text";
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

/** A compared run with its bold and links put back. */
export type StyledRun = { parts: AnswerPart[]; changed: boolean };

/**
 * Puts an answer's bold and links back on its compared runs. The words are compared without
 * styling, so a word that only turned bold isn't marked as a new word.
 */
export function withStyling(runs: ComparedPart[], answer: string): StyledRun[] {
  // Every character with the part it came from, spaced the way compareWords spaces words.
  const chars: { char: string; part: AnswerPart }[] = [];
  for (const part of parseAnswer(answer)) {
    for (const char of part.text.split("")) {
      if (!/\s/.test(char)) chars.push({ char, part });
      else if (chars.length > 0 && chars.at(-1)?.char !== " ") chars.push({ char: " ", part });
    }
  }
  let start = 0;
  return runs.map(({ text, changed }) => {
    const parts: AnswerPart[] = [];
    let from: AnswerPart | undefined;
    for (const { char, part } of chars.slice(start, start + text.length)) {
      if (part === from) parts[parts.length - 1].text += char;
      else parts.push({ ...part, text: char });
      from = part;
    }
    start += text.length + 1; // the space between two runs
    return { parts, changed };
  });
}

/**
 * Something an answer has several of. `key` finds the same item in the other version,
 * `label` is what the owner reads, and `fields` are the details an edit can change.
 */
type Item = { key: string; label: string; fields?: object; show?: Shown };

/** What to show in place of the label when it has a look of its own on the page. */
export type Shown = AnswerPart | { kind: "verse"; text: string };

/** One line of the comparison. */
export type ListedItem = { label: string; show?: Shown };

const plain = (text: string): Item => ({ key: text, label: text });

/**
 * In the order shown. The crisis line comes first because losing it matters most.
 * `moved` is the line for a list whose own order readers see, such as numbered tests.
 */
const LISTS: { label: string; items: (q: QuestionFile) => Item[]; moved?: string }[] = [
  {
    label: "Crisis line",
    items: (q) => (showsCrisisLine(q) ? [plain("Crisis line under the answer")] : []),
  },
  { label: "Title", items: (q) => [plain(q.question)] },
  {
    label: "Links in the answer",
    items: (q) =>
      parseAnswer(q.answer_summary).flatMap((p) =>
        p.kind === "link" ? [{ ...plain(`“${p.text}” to ${p.href}`), show: p }] : [],
      ),
  },
  {
    label: "Bold in the answer",
    items: (q) =>
      parseAnswer(q.answer_summary).flatMap((p) =>
        p.kind === "strong" ? [{ ...plain(`“${p.text}”`), show: p }] : [],
      ),
  },
  { label: "Also asked", items: (q) => (q.also_asked ?? []).map(plain) },
  {
    label: "Verses",
    items: (q) =>
      q.verses.map((v) => ({
        key: v.reference,
        label: v.reference,
        fields: v,
        show: { kind: "verse", text: v.text },
      })),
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
  {
    label: "Box of historical tests",
    moved: "The order of the tests or tables",
    items: ({ tests_box: box }) =>
      box
        ? [
            { key: "box", label: box.title, fields: { ...box, tests: null, tables: null } },
            ...box.tests.map((t) => ({ key: t.name, label: t.name, fields: t })),
            ...(box.tables ?? []).map((t) => ({ key: t.title, label: t.title, fields: t })),
          ]
        : [],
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

/** True when the items both versions have come in a different order. */
function reordered(before: Map<string, Item>, after: Map<string, Item>): boolean {
  const kept = [...after.keys()].filter((key) => before.has(key));
  return [...before.keys()].filter((key) => after.has(key)).some((key, i) => key !== kept[i]);
}

const listed = ({ label, show }: Item): ListedItem => (show ? { label, show } : { label });

/** What a draft changes on the live answer: its wording, then what it adds, removes and edits. */
export function compareAnswers(live: QuestionFile, draft: QuestionFile) {
  const wording = compareWords(plainAnswer(live.answer_summary), plainAnswer(draft.answer_summary));
  return {
    wording: {
      before: withStyling(wording.before, live.answer_summary),
      after: withStyling(wording.after, draft.answer_summary),
    },
    lists: LISTS.map(({ label, items, moved }) => {
      const before = new Map(items(live).map((x) => [x.key, x]));
      const after = new Map(items(draft).map((x) => [x.key, x]));
      return {
        label,
        added: [...after.values()].filter((x) => !before.has(x.key)).map(listed),
        removed: [...before.values()].filter((x) => !after.has(x.key)).map(listed),
        changed: [
          ...(moved && reordered(before, after) ? [{ label: moved }] : []),
          ...[...after.values()].flatMap((x) => {
            const old = before.get(x.key);
            const names = old ? changedFields(old.fields, x.fields) : [];
            return names.length > 0
              ? [{ ...listed(x), label: `${x.label}: ${names.join(", ")}` }]
              : [];
          }),
        ],
      };
    }).filter((l) => l.added.length + l.removed.length + l.changed.length > 0),
  };
}
