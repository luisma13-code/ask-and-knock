/**
 * Zod schemas shared by forms, server actions and API routes.
 * Rule: every input is validated on the server with one of these, even from
 * the admin screen.
 */
import { z } from "zod";

/** URL-safe identifier, e.g. "is-the-bible-reliable". */
export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes.");

/** Only http(s) links; we always link out to the original. */
export const externalUrlSchema = z.url({ protocol: /^https?$/ }).max(2048);

/** Suggest form (milestone M5). */
export const suggestionInputSchema = z.object({
  url: externalUrlSchema,
  note: z.string().trim().max(1000).optional(),
});
export type SuggestionInput = z.infer<typeof suggestionInputSchema>;

/** Turns a title into a slug: "Is the Bible reliable?" -> "is-the-bible-reliable". */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
