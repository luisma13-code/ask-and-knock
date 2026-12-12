import { z } from "zod";

/** The contact form's choices, limits and rules, shared by the page and the server. */
export const CONTACT_KINDS = {
  question: {
    label: "Suggest a question",
    hint: "Something you looked for and didn’t find.",
    messageLabel: "What would you like answered?",
    subject: "Suggested question",
  },
  feedback: {
    label: "Send feedback",
    hint: "A correction, a concern or an idea.",
    messageLabel: "Your feedback",
    subject: "Feedback",
  },
  review: {
    label: "Help review answers",
    hint: "For ministers who could review or edit content.",
    messageLabel: "Tell us about your ministry and how you’d like to help",
    subject: "Offer to review or edit",
  },
} as const;

export type ContactKind = keyof typeof CONTACT_KINDS;
export const KIND_IDS = Object.keys(CONTACT_KINDS) as [ContactKind, ...ContactKind[]];

export const LIMITS = { name: 100, email: 254, church: 150, message: 4000 } as const;

/** People rarely finish the form this fast; simple bots do. */
export const MIN_FILL_MS = 2_000;

/** Single-line fields: line breaks become spaces, so nobody can fake extra lines in the email. */
const line = (max: number) =>
  z
    .string()
    .default("")
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .pipe(z.string().max(max, `Please keep this under ${max} characters.`));

export const contactSchema = z
  .object({
    kind: z.enum(KIND_IDS, "Please choose what this is about."),
    message: z
      .string("Please write a message.")
      .trim()
      .min(5, "Please write a little more.")
      .max(LIMITS.message, `Please keep this under ${LIMITS.message} characters.`),
    name: line(LIMITS.name),
    email: line(LIMITS.email).pipe(
      z.union([z.literal(""), z.email()], "Please check this email address."),
    ),
    church: line(LIMITS.church),
  })
  // We can't follow up on an offer to help without knowing who made it.
  .refine((v) => v.kind !== "review" || v.name !== "", {
    path: ["name"],
    message: "Please add your name.",
  })
  .refine((v) => v.kind !== "review" || v.email !== "", {
    path: ["email"],
    message: "Please add your email so we can reply.",
  });

export type ContactMessage = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactMessage;

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  /** Local development without a key: the form works, but nothing is emailed. */
  | { status: "preview" }
  | { status: "error"; message: string; fields?: Partial<Record<ContactField, string>> };

export const parseKind = (value: unknown): ContactKind =>
  KIND_IDS.find((kind) => kind === value) ?? "question";

/** Link to the form with a choice, and optionally a message, already filled in. */
export function contactHref(kind: ContactKind, message?: string) {
  return `/contact?${new URLSearchParams({ kind, ...(message && { message }) })}`;
}
