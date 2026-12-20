"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { publishQuestions, saveWording, sendBack } from "@/server/admin/drafts";
import { adminEnabled, ownerClient, userClient } from "@/server/admin/supabase";
import { CONTENT_TAG } from "@/server/content/database";
import { SITE } from "@/lib/site";

// Anyone can call these addresses directly, so each one checks who is asking.

export type FormState = { message: string; problems?: string[] } | null;

const text = (form: FormData, name: string, max: number) =>
  String(form.get(name) ?? "")
    .trim()
    .slice(0, max);

async function requireOwner() {
  const client = await ownerClient();
  if (!client) redirect("/admin");
  return client;
}

export async function requestLink(_: FormState, form: FormData): Promise<FormState> {
  if (!adminEnabled()) return { message: "The private page is off here." };
  const { error } = await (
    await userClient()
  ).auth.signInWithOtp({
    email: text(form, "email", 254),
    options: { shouldCreateUser: false },
  });
  if (error) console.error("Sign-in link:", error.code, error.message);
  // The same words every time, so this can't be used to find out the owner's address.
  return { message: "If that's the owner's address, a sign-in link is on its way." };
}

export async function confirmSignIn(_: FormState, form: FormData): Promise<FormState> {
  if (!adminEnabled()) return { message: "The private page is off here." };
  const client = await userClient();
  const { error } = await client.auth.verifyOtp({
    type: "email",
    token_hash: text(form, "token", 200),
  });
  if (error) return { message: "This link has expired or was already used. Ask for a new one." };
  const { data: isOwner } = await client.rpc("is_site_owner");
  if (isOwner !== true) {
    await client.auth.signOut({ scope: "local" });
    return { message: "This account can't open the private page." };
  }
  redirect("/admin");
}

export async function signOut() {
  if (adminEnabled()) await (await userClient()).auth.signOut({ scope: "local" });
  redirect("/admin");
}

export async function publish(_: FormState, form: FormData): Promise<FormState> {
  const client = await requireOwner();
  const slugs = [...new Set(form.getAll("slug").map(String))];
  const seen = new Map(
    form.getAll("version").map((v) => {
      const [id, version = ""] = String(v).split("|");
      return [id, version] as const;
    }),
  );
  const { problems, pages } = await publishQuestions(client, slugs, seen);
  if (problems.length > 0) return { message: "Nothing was published.", problems };

  updateTag(CONTENT_TAG);
  // Next.js rebuilds a page when someone opens it, and that first visit can still get the
  // old one. So open each page once here. It also means a copy is saved right away.
  const site =
    process.env.VERCEL_ENV === "production" ? SITE.url : `http://${(await headers()).get("host")}`;
  after(() => Promise.allSettled(pages.map((page) => fetch(site + page, { cache: "no-store" }))));
  redirect(`/admin?published=${slugs.length}`);
}

export async function saveDraft(_: FormState, form: FormData): Promise<FormState> {
  const client = await requireOwner();
  const slug = text(form, "slug", 120);
  const question = text(form, "question", 200);
  const answer_summary = text(form, "answer_summary", 5000);
  if (!question || !answer_summary) return { message: "The question and answer can't be empty." };
  const saved = await saveWording(client, slug, text(form, "version", 60), {
    question,
    answer_summary,
  });
  if (!saved) return { message: "Not saved: the draft changed. Reload the page and try again." };
  redirect(`/admin/drafts/${slug}`);
}

export async function returnDraft(_: FormState, form: FormData): Promise<FormState> {
  const client = await requireOwner();
  const slug = text(form, "slug", 120);
  const note = text(form, "note", 2000);
  if (!note) return { message: "Say what should change." };
  const sent = await sendBack(client, slug, text(form, "version", 60), note);
  if (!sent) return { message: "Not sent: the draft changed. Reload the page and try again." };
  redirect("/admin");
}
