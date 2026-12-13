import "server-only";
import {
  CONTACT_KINDS,
  type ContactField,
  type ContactMessage,
  contactSchema,
  type ContactState,
  MIN_FILL_MS,
} from "@/lib/contact";
import { SITE } from "@/lib/site";

/**
 * Emails contact form messages to the site owner through Resend. Messages are
 * not stored by this site. The key and the receiving address are environment
 * variables, because the code is public.
 */
const API = "https://api.resend.com/emails";
const TIMEOUT_MS = 8_000;
/** Resend's shared sender. It only delivers to the address the Resend account was created with. */
const DEFAULT_FROM = `${SITE.name} <onboarding@resend.dev>`;

const HOUR_MS = 60 * 60 * 1000;
const PER_VISITOR = 5;
/** Slows a burst from many addresses, which could use up Resend's free 100 emails a day. */
const PER_SERVER = 20;

function settings() {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  if (!key || !to) return null;
  return { key, to, from: process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM };
}

export const canSendMessages = () => settings() !== null;

/**
 * Recent sends, kept in memory only. Each Vercel server has its own copy and
 * loses it when it stops, so this slows down abuse rather than ruling it out.
 * A firmer limit is a rate limiting rule in Vercel's firewall for POST /contact.
 */
let recent: { visitor: string; at: number }[] = [];
export const resetLimits = () => void (recent = []);

function overLimit(visitor: string, now: number) {
  recent = recent.filter((r) => now - r.at < HOUR_MS);
  if (recent.length >= PER_SERVER) return true;
  if (recent.filter((r) => r.visitor === visitor).length >= PER_VISITOR) return true;
  recent.push({ visitor, at: now });
  return false;
}

export function emailBody(m: ContactMessage) {
  const details = [
    ["About", CONTACT_KINDS[m.kind].label],
    ["Name", m.name || "Not given"],
    ["Email", m.email || "Not given"],
    ["Church or ministry", m.church || "Not given"],
  ];
  return `${details.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\n${m.message}\n`;
}

const error = (message: string, fields?: Partial<Record<ContactField, string>>): ContactState => ({
  status: "error",
  message,
  fields,
});

/** Checks a submitted form and emails it. `visitor` is the sender's IP address. */
export async function submitContact(form: FormData, visitor: string): Promise<ContactState> {
  // "website" is hidden from people, so only bots fill it in. `elapsed` is missing
  // when JavaScript is off, which is fine. The reply says the message wasn't sent, so a
  // real person caught by mistake isn't told otherwise.
  const elapsed = form.get("elapsed");
  if (form.get("website") || (elapsed && Number(elapsed) < MIN_FILL_MS)) {
    return error("That looked automated, so it wasn’t sent. Please wait a moment and try again.");
  }

  const parsed = contactSchema.safeParse(
    Object.fromEntries([...form].filter(([, value]) => typeof value === "string")),
  );
  if (!parsed.success) {
    const fields: Partial<Record<ContactField, string>> = {};
    for (const issue of parsed.error.issues) {
      fields[issue.path[0] as ContactField] ??= issue.message;
    }
    return error("Please check the highlighted fields.", fields);
  }

  const config = settings();
  if (!config) {
    if (process.env.NODE_ENV === "development") return { status: "preview" };
    return error("The contact form isn’t open yet. Please try again later.");
  }
  if (overLimit(visitor, Date.now())) {
    return error("Too many messages were sent in the last hour. Please try again later.");
  }

  const message = parsed.data;
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        subject: `[${SITE.name}] ${CONTACT_KINDS[message.kind].subject}`,
        text: emailBody(message), // plain text, so nothing a visitor types can act as HTML
        ...(message.email && { reply_to: message.email }),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Resend answered ${res.status}`);
    return { status: "sent" };
  } catch (e) {
    // Log the reason but never the message itself.
    console.error("Contact form:", e instanceof Error ? e.message : "unknown error");
    return error("Your message couldn’t be sent. It’s still here, so please try again later.");
  }
}
