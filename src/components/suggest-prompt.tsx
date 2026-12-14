import Link from "next/link";
import { contactHref } from "@/lib/contact";

/**
 * A quiet line under a list of questions, for visitors whose exact question isn't
 * there. After a search, pass the query so the contact form starts with it filled in.
 */
export function SuggestPrompt({ query }: { query?: string }) {
  return (
    <p className="text-muted-foreground text-center text-sm">
      Don’t see your exact question?{" "}
      <Link
        href={contactHref("question", query)}
        className="text-primary font-medium underline underline-offset-4"
      >
        Suggest it
      </Link>
    </p>
  );
}
