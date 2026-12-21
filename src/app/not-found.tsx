import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Shown for any address the site doesn't have, such as a mistyped question.
 * The first visit to a made-up address streams with status 200, so Next.js adds a noindex tag.
 */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="text-highlight-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
        404
      </p>
      <h1 className="text-4xl font-semibold sm:text-5xl">We couldn’t find that page</h1>
      <p className="text-muted-foreground mt-4 text-lg">
        The address may be mistyped, or the page may have moved.
      </p>
      <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 font-medium">
        <li>
          <Link href="/questions" className="text-primary underline underline-offset-4">
            See all questions
          </Link>
        </li>
        <li>
          <Link href="/bible" className="text-primary underline underline-offset-4">
            Read the Bible
          </Link>
        </li>
        <li>
          <Link href="/" className="text-primary underline underline-offset-4">
            Go to the home page
          </Link>
        </li>
      </ul>
    </div>
  );
}
