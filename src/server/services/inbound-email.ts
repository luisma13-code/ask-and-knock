import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { SITE } from "@/lib/site";

/**
 * Forwards mail sent to SITE.email to the team's inbox. Resend receives the mail
 * and calls /api/inbound-email with its id; this code fetches the message and sends
 * a copy on. Nothing is saved here. Set up in "Contact email" in README.md.
 *
 * Resend's own package has a forward() helper, but it drops the sender, so pressing
 * Reply would not reach the person who wrote. Plain fetch also avoids a dependency.
 */
const API = "https://api.resend.com";
const TIMEOUT_MS = 20_000;
/** Reject signed calls older than this, so a captured one can't be replayed later. */
const MAX_AGE_SECONDS = 5 * 60;
/** Gmail refuses mail over 25 MB, and attachments grow by a third when sent. */
const MAX_ATTACHMENT_BYTES = 18 * 1024 * 1024;

const list = z
  .array(z.string())
  .nullish()
  .transform((v) => v ?? []);

const eventSchema = z.object({
  type: z.string(),
  data: z.object({
    email_id: z.string().min(1),
    to: list,
    cc: list,
    bcc: list,
    received_for: list,
  }),
});

const emailSchema = z.object({
  from: z.string(),
  reply_to: list,
  subject: z.string().nullish(),
  html: z.string().nullish(),
  text: z.string().nullish(),
  headers: z.record(z.string(), z.unknown()).nullish(),
  authentication: z.object({ dmarc: z.string().nullish() }).nullish(),
});

const attachmentsSchema = z.object({
  data: z.array(
    z.object({
      filename: z.string().nullish(),
      size: z.number(),
      content_type: z.string().nullish(),
      content_id: z.string().nullish(),
      download_url: z.url(),
    }),
  ),
});
type Attachment = z.infer<typeof attachmentsSchema>["data"][number];

type Result = { status: number; message: string };

function settings() {
  const key = process.env.RESEND_INBOUND_API_KEY?.trim();
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  const to = process.env.INBOUND_FORWARD_TO?.trim();
  if (!key || !secret || !to) return null;
  return { key, secret, to };
}

/**
 * Checks that a call really came from Resend. Resend signs "id.timestamp.body" with
 * HMAC-SHA256 (the Standard Webhooks scheme, through Svix). The header can hold
 * several signatures while a secret is being replaced; one match is enough.
 */
export function isSignedByResend(body: string, headers: Headers, secret: string, now = Date.now()) {
  const id = headers.get("svix-id");
  const timestamp = headers.get("svix-timestamp");
  const signatures = headers.get("svix-signature");
  if (!id || !timestamp || !signatures) return false;
  // Written so that a timestamp that isn't a number (NaN) fails too.
  if (!(Math.abs(now / 1000 - Number(timestamp)) <= MAX_AGE_SECONDS)) return false;

  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
  return signatures.split(" ").some((entry) => {
    const [version, value = ""] = entry.split(",");
    const given = Buffer.from(value, "base64");
    return version === "v1" && given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/** The address in `Ann <ann@example.com>`, in lowercase. */
const addressOf = (value: string) =>
  (/<([^<>]+)>\s*$/.exec(value)?.[1] ?? value).trim().toLowerCase();

/** `Ann <ann@example.com>` becomes `"Ann via Ask & Knock" <hello@askandknock.com>`. */
function forwardedFrom(email: z.infer<typeof emailSchema>) {
  // `from` is the bare address; the sender's name is only in the original header.
  const header = email.headers?.from;
  const full = typeof header === "string" ? header : email.from;
  const name = full
    .replace(/<[^<>]*>\s*$/, "")
    .replace(/["<>\\\p{Cc}]/gu, "")
    .trim();
  return `"${(name || addressOf(email.from)).slice(0, 80)} via ${SITE.name}" <${SITE.email}>`;
}

async function resend(key: string, path: string, init: RequestInit = {}) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
}

async function read<T>(key: string, path: string, schema: z.ZodType<T>): Promise<T> {
  const res = await resend(key, path);
  if (!res.ok) throw new Error(`Resend answered ${res.status} when reading the email`);
  return schema.parse(await res.json());
}

async function download(file: Attachment, index: number) {
  const res = await fetch(file.download_url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`An attachment download answered ${res.status}`);
  return {
    filename: file.filename || `attachment-${index + 1}`,
    content: Buffer.from(await res.arrayBuffer()).toString("base64"),
    ...(file.content_type && { content_type: file.content_type }),
    // Pictures inside the message are found by this id.
    ...(file.content_id && { content_id: file.content_id.replace(/^<|>$/g, "") }),
  };
}

async function forward(id: string, { key, to }: { key: string; to: string }) {
  const path = `/emails/receiving/${encodeURIComponent(id)}`;
  // cid keeps pictures as attachments. Gmail doesn't show the default, data URIs.
  const [email, { data: files }] = await Promise.all([
    read(key, `${path}?html_format=cid`, emailSchema),
    read(key, `${path}/attachments?limit=100`, attachmentsSchema),
  ]);

  // Forwarding signs the mail as ours, which hides a faked sender from Gmail's own check.
  const faked = email.authentication?.dmarc === "fail";
  const message = {
    from: forwardedFrom(email),
    to: [to],
    reply_to: email.reply_to.length ? email.reply_to : [email.from],
    subject: `${faked ? "[Sender not verified] " : ""}${email.subject || "(no subject)"}`,
    ...(email.html && { html: email.html }),
    ...(email.text || !email.html ? { text: email.text || "(This email had no text.)" } : {}),
  };
  // Resend sends only one email per idempotency key, so a repeated call can't forward twice.
  const send = (body: object, suffix = "") =>
    resend(key, "/emails", {
      method: "POST",
      headers: { "Idempotency-Key": `inbound-${id}${suffix}` },
      body: JSON.stringify(body),
    });

  const fits = files.reduce((sum, file) => sum + file.size, 0) <= MAX_ATTACHMENT_BYTES;
  if (fits) {
    const attachments = await Promise.all(files.map(download));
    const res = await send({ ...message, ...(attachments.length && { attachments }) });
    if (res.ok) return;
    // 400 and 422 mean Resend won't accept this email, which is usually a blocked
    // file type. Anything else may work on the next try.
    if (!files.length || ![400, 422].includes(res.status)) {
      throw new Error(`Resend answered ${res.status} when forwarding`);
    }
  }

  const names = files.map((file) => file.filename || "unnamed file").join(", ");
  const res = await send(
    {
      ...message,
      // Plain text only, so a file name can't act as HTML.
      html: undefined,
      text: `[Attachments not forwarded: ${names}. Open this email in Resend within 30 days to get them.]\n\n${email.text || "(This email has no plain text version. Open it in Resend to read it.)"}`,
    },
    "-without-files",
  );
  if (!res.ok) throw new Error(`Resend answered ${res.status} when forwarding without files`);
}

/** Handles one call from Resend. Logs say what went wrong, never who wrote or what. */
export async function handleInboundEmail(body: string, headers: Headers): Promise<Result> {
  const config = settings();
  if (!config) {
    console.error("Inbound email: a setting is missing. See Contact email in README.md.");
    return { status: 503, message: "not set up" };
  }
  if (!isSignedByResend(body, headers, config.secret)) {
    return { status: 401, message: "invalid signature" };
  }
  // Forwarding to our own domain would arrive back here and loop forever.
  if (addressOf(config.to).endsWith(`@${SITE.email.split("@")[1]}`)) {
    console.error("Inbound email: INBOUND_FORWARD_TO can't be an address on this site's domain.");
    return { status: 503, message: "not set up" };
  }

  try {
    const event = eventSchema.safeParse(JSON.parse(body));
    if (!event.success || event.data.type !== "email.received") {
      return { status: 200, message: "ignored" };
    }
    // Resend accepts mail for every address at the domain. Most of the rest is spam.
    const { email_id, to, cc, bcc, received_for } = event.data.data;
    if (![...to, ...cc, ...bcc, ...received_for].some((a) => addressOf(a) === SITE.email)) {
      return { status: 200, message: "ignored" };
    }
    await forward(email_id, config);
    return { status: 200, message: "forwarded" };
  } catch (e) {
    const reason =
      e instanceof z.ZodError
        ? "unexpected answer from Resend"
        : e instanceof Error
          ? e.message
          : "unknown error";
    console.error("Inbound email:", reason);
    return { status: 502, message: "not forwarded" };
  }
}
