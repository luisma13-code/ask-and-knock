"use server";

import { headers } from "next/headers";
import type { ContactState } from "@/lib/contact";
import { submitContact } from "@/server/services/contact";

/** Anyone can call this, so submitContact treats everything in the form as untrusted. */
export async function sendContactMessage(_: ContactState, form: FormData): Promise<ContactState> {
  // Vercel sets x-forwarded-for itself, so visitors can't fake it there.
  const forwarded = (await headers()).get("x-forwarded-for");
  return submitContact(form, forwarded?.split(",")[0].trim() || "unknown");
}
