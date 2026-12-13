import { handleInboundEmail } from "@/server/services/inbound-email";

/** Long enough to download and resend an email with large attachments. */
export const maxDuration = 60;

/**
 * Resend calls this address when an email arrives at the site's domain. Any status
 * other than 200 makes Resend try again later (for about a day).
 */
export async function POST(request: Request) {
  // The signature covers the exact text Resend sent, so read it before parsing.
  const result = await handleInboundEmail(await request.text(), request.headers);
  return Response.json({ result: result.message }, { status: result.status });
}
