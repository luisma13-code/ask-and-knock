/**
 * Type-ahead matching for the question search box. Runs in the browser, so it
 * stays tiny: a question matches when every word typed is the start of some
 * word in its title or category ("resur" finds "Is the resurrection
 * historical?"). Title matches rank first, then the original order.
 */
export type Suggestion = { slug: string; title: string; categoryName: string | null };

const STOP = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "do",
  "does",
  "did",
  "can",
  "of",
  "to",
  "why",
  "how",
  "what",
  "who",
  "where",
  "when",
]);

const words = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

export function suggestQuestions(query: string, all: Suggestion[], limit = 6): Suggestion[] {
  const typed = words(query);
  const terms = typed.filter((w) => !STOP.has(w));
  // Only stop words so far ("why is"): keep the last one as a prefix so "wh" still works.
  const needles = terms.length > 0 ? terms : typed.slice(-1);
  if (needles.length === 0 || needles.join("").length < 2) return [];

  const ranked: { s: Suggestion; score: number; i: number }[] = [];
  all.forEach((s, i) => {
    const title = words(s.title);
    const category = words(s.categoryName ?? "");
    let score = 0;
    for (const n of needles) {
      if (title.some((w) => w.startsWith(n))) score += 2;
      else if (category.some((w) => w.startsWith(n))) score += 1;
      else return;
    }
    ranked.push({ s, score, i });
  });
  return ranked
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((r) => r.s);
}
