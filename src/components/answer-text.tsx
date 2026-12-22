import Link from "next/link";
import type { AnswerPart } from "@/lib/answer-text";

const PASSAGE_PAGE = /^\/passages\/([a-z0-9-]+)$/;

export type PassageHref = (slug: string) => string;

/**
 * An answer's words with their bold and links. Shared by the question pages and the private
 * comparison, so a draft looks the way readers will see it.
 */
export function AnswerText({
  parts,
  passageHref = (slug) => `/passages/${slug}`,
}: {
  parts: AnswerPart[];
  passageHref?: PassageHref;
}) {
  const answerHref = (href: string) => {
    const passage = PASSAGE_PAGE.exec(href)?.[1];
    return passage ? passageHref(passage) : href;
  };
  return parts.map((part, i) =>
    part.kind === "link" ? (
      <Link
        key={i}
        href={answerHref(part.href)}
        className="text-primary decoration-highlight underline underline-offset-4 hover:decoration-2"
      >
        {part.text}
      </Link>
    ) : part.kind === "strong" ? (
      <strong key={i} className="font-semibold">
        {part.text}
      </strong>
    ) : (
      part.text
    ),
  );
}
