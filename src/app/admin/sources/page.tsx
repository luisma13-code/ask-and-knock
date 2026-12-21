import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PUBLISHER_KINDS, type Publisher } from "@/content/schema";
import { listPublisherRows, type PublisherRow } from "@/server/admin/publishers";
import { adminEnabled, ownerClient } from "@/server/admin/supabase";
import { ActionForm, fieldClass } from "../action-form";
import { removePublisher, savePublisher } from "../actions";

export const metadata: Metadata = { title: "Approved sources" };

const KIND_LABELS: Record<Publisher["kind"], string> = {
  approved: "Approved: may support an answer and appear as a resource",
  reference: "Reference: facts about history, manuscripts or words, never a doctrine",
  museum: "Museum: cited only on the evidence card for its own find",
  other_view: "Other view: only under Other perspectives",
  own_teaching: "A group's own teaching: only to show what that group teaches",
};

const DONE: Record<string, string> = {
  added: "Added. The site uses it now.",
  saved: "Saved. The site uses the change now.",
  removed: "Removed from the list.",
};

/** The owner's list of publishers the site may link to, where they add, change and remove them. */
export default async function SourcesPage({ searchParams }: PageProps<"/admin/sources">) {
  if (!adminEnabled()) notFound();
  const client = await ownerClient();
  if (!client) redirect("/admin");
  const { done } = await searchParams;
  const rows = await listPublisherRows(client);
  const message = typeof done === "string" ? DONE[done] : undefined;

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Link href="/admin" className="text-muted-foreground text-sm underline">
        Back to drafts
      </Link>
      <h1 className="mt-4 text-4xl font-semibold">Approved sources</h1>
      <p className="text-muted-foreground mt-2">
        The ministries and publishers answers may cite. The{" "}
        <Link href="/standard" className="underline">
          What we believe
        </Link>{" "}
        page shows this list. A change that would break a live answer is refused, with the reason.
      </p>
      {message && (
        <p role="status" className="bg-highlight-soft mt-6 rounded-xl p-4 font-medium">
          {message}
        </p>
      )}

      <details className="bg-card mt-8 rounded-2xl border p-5 shadow-sm">
        <summary className="font-heading cursor-pointer text-xl font-semibold">
          Add a publisher
        </summary>
        <PublisherForm id="new" />
      </details>

      {PUBLISHER_KINDS.map((kind) => {
        const ofKind = rows.filter((r) => r.publisher.kind === kind);
        if (ofKind.length === 0) return null;
        return (
          <section key={kind} aria-labelledby={`kind-${kind}`} className="mt-10">
            <h2 id={`kind-${kind}`} className="text-2xl font-semibold">
              {KIND_LABELS[kind].split(":")[0]} ({ofKind.length})
            </h2>
            <ul className="mt-4 space-y-3">
              {ofKind.map((row) => (
                <PublisherItem key={row.publisher.name} row={row} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function PublisherItem({ row }: { row: PublisherRow }) {
  const p = row.publisher;
  return (
    <li className="bg-card rounded-2xl border p-5 shadow-sm">
      <details>
        <summary className="cursor-pointer">
          <span className="font-heading text-lg font-semibold">{p.name}</span>
          <span className="text-muted-foreground ml-2 text-sm">
            {[...p.sites, ...(p.channels ?? [])].join(", ")}
          </span>
        </summary>
        <PublisherForm id={p.name} row={row} />
        <ActionForm action={removePublisher} submit="Remove from the list" variant="quiet">
          <input type="hidden" name="original" value={p.name} />
          <input type="hidden" name="version" value={row.updated_at} />
        </ActionForm>
      </details>
    </li>
  );
}

function PublisherForm({ id, row }: { id: string; row?: PublisherRow }) {
  const p = row?.publisher;
  const today = new Date().toISOString().slice(0, 10);
  const field = (name: string) => `${name}-${id}`;
  return (
    <ActionForm action={savePublisher} submit={row ? "Save changes" : "Add"} className="mt-2">
      <input type="hidden" name="original" value={p?.name ?? ""} />
      <input type="hidden" name="version" value={row?.updated_at ?? ""} />

      <Label htmlFor={field("name")}>Name, exactly as resources credit it</Label>
      <input
        id={field("name")}
        name="name"
        required
        defaultValue={p?.name}
        className={fieldClass}
      />

      <Label htmlFor={field("kind")}>May be used for</Label>
      <select
        id={field("kind")}
        name="kind"
        defaultValue={p?.kind ?? "approved"}
        className={fieldClass}
      >
        {PUBLISHER_KINDS.map((k) => (
          <option key={k} value={k}>
            {KIND_LABELS[k]}
          </option>
        ))}
      </select>

      <Label htmlFor={field("sites")}>Websites, one per line (for example gotquestions.org)</Label>
      <textarea
        id={field("sites")}
        name="sites"
        rows={2}
        defaultValue={p?.sites.join("\n")}
        className={fieldClass}
      />

      <Label htmlFor={field("channels")}>
        YouTube channels, one per line (for example @gotquestions)
      </Label>
      <textarea
        id={field("channels")}
        name="channels"
        rows={2}
        defaultValue={p?.channels?.join("\n")}
        className={fieldClass}
      />

      <Label htmlFor={field("authors")}>
        Only these authors, one per line (leave empty for all)
      </Label>
      <textarea
        id={field("authors")}
        name="authors"
        rows={2}
        defaultValue={p?.authors?.join("\n")}
        className={fieldClass}
      />

      <Label htmlFor={field("statement")}>Statement of faith link (needed when approved)</Label>
      <input
        id={field("statement")}
        name="statement"
        type="url"
        defaultValue={p?.statement ?? ""}
        className={fieldClass}
      />

      <Label htmlFor={field("statement_from")}>
        Statement from, when it isn&apos;t their own (optional)
      </Label>
      <input
        id={field("statement_from")}
        name="statement_from"
        defaultValue={p?.statement_from}
        className={fieldClass}
      />

      <Label htmlFor={field("note")}>Note (optional)</Label>
      <textarea
        id={field("note")}
        name="note"
        rows={2}
        defaultValue={p?.note}
        className={fieldClass}
      />

      <Label htmlFor={field("checked_at")}>Last checked</Label>
      <input
        id={field("checked_at")}
        name="checked_at"
        type="date"
        required
        defaultValue={p?.checked_at ?? today}
        className={fieldClass}
      />
    </ActionForm>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mt-4 block font-medium">
      {children}
    </label>
  );
}
