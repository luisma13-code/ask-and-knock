import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { draftId } from "@/server/admin/check-drafts";
import { type DraftSet, listDraftSets } from "@/server/admin/drafts";
import { adminEnabled, ownerClient } from "@/server/admin/supabase";
import { ActionForm } from "./action-form";
import { publish, signInWithGoogle, signOut } from "./actions";

/** The owner's list of drafts, or the sign-in form for anyone else. */
export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  if (!adminEnabled()) notFound();
  const client = await ownerClient();
  const { published: count, problem } = await searchParams;
  if (!client) return <SignIn problem={problem} />;

  const published = Number(count) || 0;
  const { sets, loose } = await listDraftSets(client);
  const capitals = sets.filter((s) => s.capitalsOnly);
  const waiting = sets.filter((s) => !s.question.note && !s.capitalsOnly);
  const sentBack = sets.filter((s) => s.question.note);

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Drafts</h1>
        <div className="flex items-center gap-4 text-sm">
          <Link
            href="/admin/sources"
            className="text-muted-foreground hover:text-foreground underline"
          >
            Approved sources
          </Link>
          <form action={signOut}>
            <button className="text-muted-foreground hover:text-foreground underline">
              Sign out
            </button>
          </form>
        </div>
      </div>
      {published > 0 && (
        <p role="status" className="bg-highlight-soft mt-6 rounded-xl p-4 font-medium">
          {published === 1 ? "1 question is live." : `${published} questions are live.`}
        </p>
      )}

      {capitals.length > 0 && <CapitalsOnly sets={capitals} />}

      {waiting.length === 0 ? (
        <p className="text-muted-foreground mt-6">
          {capitals.length > 0 ? "Nothing else" : "Nothing"} is waiting for you.
        </p>
      ) : (
        <ActionForm action={publish} submit="Publish the ones I ticked" className="mt-6">
          <p className="text-muted-foreground">
            Open a draft to read it as visitors will see it. Tick the ones to publish together.
          </p>
          <ul className="mt-4 space-y-3">
            {waiting.map((set) => (
              <DraftItem key={set.question.slug} set={set} selectable />
            ))}
          </ul>
        </ActionForm>
      )}

      {sentBack.length > 0 && (
        <section aria-labelledby="sent-back" className="mt-12">
          <h2 id="sent-back" className="text-2xl font-semibold">
            Sent back
          </h2>
          <ul className="mt-4 space-y-3">
            {sentBack.map((set) => (
              <DraftItem key={set.question.slug} set={set} />
            ))}
          </ul>
        </section>
      )}
      {loose.length > 0 && (
        <p className="text-muted-foreground mt-12 text-sm">
          Not used by any draft question: {loose.map(draftId).join(", ")}.
        </p>
      )}
    </div>
  );
}

/** Which version of each draft was on screen, so one that changed since isn't published. */
function Versions({ set: { question, attached } }: { set: DraftSet }) {
  return [question, ...attached].map((d) => (
    <input key={draftId(d)} type="hidden" name="version" value={`${draftId(d)}|${d.updated_at}`} />
  ));
}

const titleOf = ({ question: d }: DraftSet) =>
  (d.kind === "question" && d.entry?.question) || d.slug;

/** Drafts that read the same as the live page apart from capitals, published with one button. */
function CapitalsOnly({ sets }: { sets: DraftSet[] }) {
  const pages = new Set(sets.flatMap((s) => s.attached.map(draftId))).size;
  return (
    <section
      aria-labelledby="capitals-only"
      className="bg-card mt-6 rounded-2xl border p-5 shadow-sm"
    >
      <h2 id="capitals-only" className="text-2xl font-semibold">
        Only capitals change
      </h2>
      <p className="text-muted-foreground mt-2">
        {sets.length === 1 ? "1 question" : `${sets.length} questions`}
        {pages > 0 && ` and ${pages} page${pages === 1 ? "" : "s"} they use`} say the same as the
        live site, with nothing changed but capital letters.
      </p>
      <details className="mt-3">
        <summary className="cursor-pointer font-medium">See which ones</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {sets.map((set) => (
            <li key={set.question.slug}>
              <Link href={`/admin/drafts/${set.question.slug}`} className="hover:underline">
                {titleOf(set)}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      <ActionForm
        action={publish}
        submit={sets.length === 1 ? "Publish it" : `Publish all ${sets.length}`}
      >
        {sets.map((set) => (
          <Fragment key={set.question.slug}>
            <input type="hidden" name="slug" value={set.question.slug} />
            <Versions set={set} />
          </Fragment>
        ))}
      </ActionForm>
    </section>
  );
}

function DraftItem({ set, selectable = false }: { set: DraftSet; selectable?: boolean }) {
  const { question, attached, problems, needsOthers, live } = set;
  const title = titleOf(set);
  const extras = attached.length;
  return (
    <li className="bg-card flex gap-4 rounded-2xl border p-5 shadow-sm">
      {selectable && (
        <>
          <input
            type="checkbox"
            name="slug"
            value={question.slug}
            disabled={problems.length > 0}
            aria-label={`Publish "${title}"`}
            className="accent-primary mt-1.5 size-5 shrink-0"
          />
          <Versions set={set} />
        </>
      )}
      <div className="min-w-0">
        <Link
          href={`/admin/drafts/${question.slug}`}
          className="font-heading text-xl font-semibold hover:underline"
        >
          {title}
        </Link>
        <p className="text-muted-foreground mt-1 text-sm">
          {live ? "Changes a live answer" : "New question"}
          {extras > 0 && ` · with ${extras} new or changed page${extras === 1 ? "" : "s"}`}
        </p>
        {question.note && <p className="mt-2 text-sm">Your note: {question.note}</p>}
        {needsOthers.length > 0 && (
          <p className="mt-2 text-sm">Links to another draft, so tick that one too.</p>
        )}
        {problems.length > 0 && (
          <p className="text-destructive mt-2 text-sm font-medium">
            {problems.length === 1 ? "1 problem" : `${problems.length} problems`} to fix before it
            can be published
          </p>
        )}
      </div>
    </li>
  );
}

const PROBLEMS: Record<string, string> = {
  account: "This account can't open the private page. Try again with the owner's account.",
  failed: "Sign-in didn't finish. Please try again.",
};

function SignIn({ problem }: { problem?: string | string[] }) {
  const message = typeof problem === "string" ? PROBLEMS[problem] : undefined;
  return (
    <div className="mx-auto max-w-md px-4 pt-16 sm:px-6">
      <h1 className="text-3xl font-semibold">Sign in</h1>
      <p className="text-muted-foreground mt-2">This page is only for the site&apos;s owner.</p>
      {message && (
        <p role="alert" className="bg-highlight-soft mt-6 rounded-xl p-4 text-sm font-medium">
          {message}
        </p>
      )}
      <ActionForm action={signInWithGoogle} submit="Continue with Google" className="mt-2" />
    </div>
  );
}
