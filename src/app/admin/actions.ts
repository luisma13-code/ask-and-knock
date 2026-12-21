"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { after } from "next/server";
import { publishQuestions, saveWording, sendBack } from "@/server/admin/drafts";
import { type PublisherFields, publisherFromForm } from "@/server/admin/publisher-changes";
import { changePublisher } from "@/server/admin/publishers";
import { adminEnabled, ownerClient, type UserClient, userClient } from "@/server/admin/supabase";
import { CONTENT_TAG } from "@/server/content/database";
import { SITE } from "@/lib/site";

// Anyone can call these addresses directly, so each one checks who is asking.

export type FormState = { message: string; problems?: string[] } | null;

const text = (form: FormData, name: string, max: number) =>
  String(form.get(name) ?? "")
    .trim()
    .slice(0, max);

/** The live address, or this computer's while developing. */
async function siteAddress() {
  return process.env.VERCEL_ENV === "production"
    ? SITE.url
    : `http://${(await headers()).get("host")}`;
}

/**
 * Runs an action for the owner only. If it can't, the message leaves the form as
 * it is, so nothing the owner typed is lost.
 */
async function asOwner(action: (client: UserClient) => Promise<FormState>): Promise<FormState> {
  try {
    const client = await ownerClient();
    if (!client) {
      return { message: "You're signed out. Sign in again in another tab, then try once more." };
    }
    return await action(client);
  } catch (err) {
    unstable_rethrow(err); // redirect() works by throwing
    console.error("Private page:", err);
    return { message: "The database isn't answering. Reload in a moment to see where it stands." };
  }
}

/** Sends the visitor to Google, which sends them back to /admin/callback. */
export async function signInWithGoogle(): Promise<FormState> {
  if (!adminEnabled()) return { message: "The private page is off here." };
  const { data, error } = await (
    await userClient()
  ).auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await siteAddress()}/admin/callback`,
      // Always ask which account, so a wrong choice is easy to correct.
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) return { message: "Google sign-in isn't working. Try again later." };
  redirect(data.url);
}

export async function signOut() {
  if (adminEnabled()) await (await userClient()).auth.signOut({ scope: "local" });
  redirect("/admin");
}

export async function publish(_: FormState, form: FormData): Promise<FormState> {
  return asOwner(async (client) => {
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
    const site = await siteAddress();
    after(() => Promise.allSettled(pages.map((page) => fetch(site + page, { cache: "no-store" }))));
    redirect(`/admin?published=${slugs.length}`);
  });
}

export async function saveDraft(_: FormState, form: FormData): Promise<FormState> {
  return asOwner(async (client) => {
    const slug = text(form, "slug", 120);
    const problems = await saveWording(client, slug, text(form, "version", 60), {
      question: text(form, "question", 1000),
      answer_summary: text(form, "answer_summary", 5000),
      show_crisis_line: form.get("show_crisis_line") === "on",
    });
    if (problems.length > 0) return { message: "Not saved.", problems };
    redirect(`/admin/drafts/${slug}`);
  });
}

export async function returnDraft(_: FormState, form: FormData): Promise<FormState> {
  return asOwner(async (client) => {
    const note = text(form, "note", 2000);
    if (!note) return { message: "Say what should change." };
    const sent = await sendBack(client, text(form, "slug", 120), text(form, "version", 60), note);
    if (!sent) return { message: "Not sent: the draft changed. Reload the page and try again." };
    redirect("/admin");
  });
}

const PUBLISHER_FIELDS: (keyof PublisherFields)[] = [
  "name",
  "kind",
  "sites",
  "channels",
  "authors",
  "statement",
  "statement_from",
  "note",
  "checked_at",
];

/** Refreshes the pages that show the list, and opens the main ones so the next visitor gets them. */
async function afterListChange(done: string) {
  updateTag(CONTENT_TAG);
  const site = await siteAddress();
  after(() =>
    Promise.allSettled(["/standard", "/"].map((page) => fetch(site + page, { cache: "no-store" }))),
  );
  redirect(`/admin/sources?done=${done}`);
}

/** Adds a publisher, or changes the one named in `original`. */
export async function savePublisher(_: FormState, form: FormData): Promise<FormState> {
  return asOwner(async (client) => {
    const fields = Object.fromEntries(
      PUBLISHER_FIELDS.map((f) => [f, text(form, f, 2000)]),
    ) as PublisherFields;
    const { publisher, problems } = publisherFromForm(fields);
    if (problems) return { message: "Not saved.", problems };
    const original = text(form, "original", 200) || null;
    const stopped = await changePublisher(client, original, text(form, "version", 60), publisher);
    if (stopped.length > 0) return { message: "Not saved.", problems: stopped };
    await afterListChange(original ? "saved" : "added");
    return null;
  });
}

/** Takes a publisher off the list, unless a live answer or find still uses it. */
export async function removePublisher(_: FormState, form: FormData): Promise<FormState> {
  return asOwner(async (client) => {
    const name = text(form, "original", 200);
    const stopped = await changePublisher(client, name, text(form, "version", 60), null);
    if (stopped.length > 0) return { message: "Not removed.", problems: stopped };
    await afterListChange("removed");
    return null;
  });
}
