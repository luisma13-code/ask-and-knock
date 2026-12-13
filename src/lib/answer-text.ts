/**
 * The small amount of styling an `answer_summary` may use:
 *
 *   **key idea**                     bold
 *   [words](/passages/john-14-1-11)  a link to another page of this site
 *
 * Anything else is shown as plain text, so a content file can never add HTML or
 * a link to another site. `npm run content:check` checks that links exist.
 */
export type AnswerPart =
  { kind: "text" | "strong"; text: string } | { kind: "link"; text: string; href: string };

const STYLED = /\*\*([^*]+)\*\*|\[([^[\]]+)\]\((\/(?!\/)[^()\s]+)\)/g;

/** Splits an answer into plain, bold and linked parts, in order. */
export function parseAnswer(text: string): AnswerPart[] {
  const parts: AnswerPart[] = [];
  let end = 0;
  for (const match of text.matchAll(STYLED)) {
    if (match.index > end) parts.push({ kind: "text", text: text.slice(end, match.index) });
    const [whole, bold, linked, href] = match;
    parts.push(
      bold === undefined ? { kind: "link", text: linked, href } : { kind: "strong", text: bold },
    );
    end = match.index + whole.length;
  }
  if (end < text.length) parts.push({ kind: "text", text: text.slice(end) });
  return parts;
}

/** The answer without styling, for search, link previews and word counts. */
export function plainAnswer(text: string): string {
  return parseAnswer(text)
    .map((part) => part.text)
    .join("");
}
