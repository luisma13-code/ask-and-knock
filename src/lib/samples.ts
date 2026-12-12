import { notFound } from "next/navigation";

/**
 * The made-up minister pages under /samples are for demos. They always show with
 * `npm run dev`. A deployed site shows them only when SHOW_SAMPLE_PAGES is "true",
 * so forgetting the setting hides them. Read at build time: redeploy after a change.
 */
export const showSamplePages = () =>
  process.env.NODE_ENV === "development" || process.env.SHOW_SAMPLE_PAGES?.trim() === "true";

/** Call first in every page under /samples. Answers 404 when the samples are hidden. */
export function requireSamplePages() {
  if (!showSamplePages()) notFound();
}
