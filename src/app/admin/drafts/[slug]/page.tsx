import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EvidenceCards } from "@/components/evidence-cards";
import { QuestionArticle } from "@/components/question-article";
import type { EvidenceFile, PassageFile } from "@/content/schema";
import { mentionsCrisis, showsCrisisLine } from "@/lib/legal";
import { draftId } from "@/server/admin/check-drafts";
import { listDraftSets } from "@/server/admin/drafts";
import { ownerClient } from "@/server/admin/supabase";
import { getEvidence } from "@/server/services/evidence";
import { toQuestionPage } from "@/server/services/questions";
import { ActionForm, fieldClass, ProblemList } from "../../action-form";
import { publish, returnDraft, saveDraft } from "../../actions";
import { LiveComparison } from "./live-comparison";

/** One draft as visitors will see it, with the buttons to publish, fix or send it back. */
export default async function DraftPage({ params }: PageProps<"/admin/drafts/[slug]">) {
  const client = await ownerClient();
  if (!client) redirect("/admin");
  const { slug } = await params;
  const set = (await listDraftSets(client)).sets.find((s) => s.question.slug === slug);
  if (!set) notFound();

  const { question, attached, problems, needsOthers, live } = set;
  const entry = question.kind === "question" ? question.entry : null;
  const passages = attached.flatMap((d) => (d.kind === "passage" && d.entry ? [d.entry] : []));
  const finds: EvidenceFile[] = attached.flatMap((d) =>
    d.kind === "evidence" && d.entry ? [d.entry] : [],
  );
  // A new passage has no page until it's published, so its links jump to it further down.
  const passageId = (passage: string) => `${slug}-passage-${passage}`;
  const passageHref = (passage: string) =>
    passages.some((p) => p.slug === passage) ? `#${passageId(passage)}` : `/passages/${passage}`;
  // Next.js keeps recently visited pages in the document, so ids include the slug.
  const identity = (
    <>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="version" value={question.updated_at} />
    </>
  );

  return (
    <>
      <section
        aria-label="Draft"
        className="bg-highlight-soft border-b px-4 py-6 sm:px-6 print:hidden"
      >
        <div className="mx-auto max-w-3xl">
          <Link href="/admin" className="text-sm underline">
            All drafts
          </Link>
          <p className="mt-2 text-lg font-semibold">
            {live ? "Draft changes to a live answer" : "Draft of a new question"}. Only you can see
            this.
          </p>
          {question.note && <p className="mt-2">You sent this back: {question.note}</p>}
          {problems.length > 0 && (
            <div className="mt-3">
              <p className="font-medium">Fix these before publishing:</p>
              <ProblemList problems={problems} />
            </div>
          )}
          {needsOthers.length > 0 && (
            <div className="mt-3">
              <p className="font-medium">
                This links to another draft. Tick both in the list to publish them together:
              </p>
              <ProblemList problems={needsOthers} />
            </div>
          )}
          {entry && mentionsCrisis(entry) && !showsCrisisLine(entry) && (
            <p className="mt-3 font-medium">
              This answer touches on suffering or self-harm. Consider adding the crisis line, under
              &ldquo;Fix the wording.&rdquo;
            </p>
          )}
          <ActionForm
            action={publish}
            submit="Publish"
            disabled={problems.length + needsOthers.length > 0 || question.note !== null}
          >
            <input type="hidden" name="slug" value={slug} />
            {[question, ...attached].map((d) => (
              <input
                key={draftId(d)}
                type="hidden"
                name="version"
                value={`${draftId(d)}|${d.updated_at}`}
              />
            ))}
          </ActionForm>

          {entry && (
            <details className="mt-5">
              <summary className="cursor-pointer font-medium">Fix the wording</summary>
              <ActionForm action={saveDraft} submit="Save" variant="quiet" className="mt-3">
                {identity}
                <label htmlFor={`question-${slug}`} className="font-medium">
                  Question
                </label>
                <input
                  id={`question-${slug}`}
                  name="question"
                  required
                  minLength={5}
                  maxLength={200}
                  defaultValue={entry.question}
                  className={fieldClass}
                />
                <label htmlFor={`answer-${slug}`} className="mt-4 block font-medium">
                  Short answer
                </label>
                <textarea
                  id={`answer-${slug}`}
                  name="answer_summary"
                  required
                  rows={10}
                  maxLength={5000}
                  defaultValue={entry.answer_summary}
                  className={fieldClass}
                />
                <label className="mt-4 flex items-center gap-3">
                  <input
                    type="checkbox"
                    name="show_crisis_line"
                    defaultChecked={entry.show_crisis_line}
                    className="accent-primary size-5"
                  />
                  Show the crisis line under the answer
                </label>
              </ActionForm>
            </details>
          )}
          <details className="mt-3">
            <summary className="cursor-pointer font-medium">Send it back with a note</summary>
            <ActionForm action={returnDraft} submit="Send back" variant="quiet" className="mt-3">
              {identity}
              <label htmlFor={`note-${slug}`} className="font-medium">
                What should change?
              </label>
              <textarea
                id={`note-${slug}`}
                name="note"
                required
                rows={4}
                maxLength={2000}
                defaultValue={question.note ?? ""}
                className={fieldClass}
              />
            </ActionForm>
          </details>
        </div>
      </section>

      {live && entry && <LiveComparison live={live} draft={entry} />}
      {entry && (
        <QuestionArticle q={await toQuestionPage(entry, finds)} passageHref={passageHref} />
      )}
      {passages.map((p) => (
        <DraftPassage key={p.slug} id={passageId(p.slug)} p={p} finds={finds} />
      ))}
    </>
  );
}

/** A passage page that will go live with the question. */
async function DraftPassage({
  id,
  p,
  finds,
}: {
  id: string;
  p: PassageFile;
  finds: EvidenceFile[];
}) {
  return (
    <section
      id={id}
      aria-label={`Passage page: ${p.reference}`}
      className="mx-auto mt-14 max-w-3xl scroll-mt-20 border-t px-4 pt-10 sm:px-6"
    >
      <p className="text-muted-foreground text-sm">Passage page published with this question</p>
      <h2 className="mt-1 text-3xl font-semibold">{p.reference}</h2>
      <p className="mt-4 leading-relaxed">
        {p.passage_verses.map((v) => (
          <span key={v.number}>
            <sup className="mr-1 text-xs">{v.number}</sup>
            {p.focus_verses.includes(v.number) ? <strong>{v.text}</strong> : v.text}{" "}
          </span>
        ))}
      </p>
      <ul className="mt-6 space-y-4">
        {p.study_notes.map((n) => (
          <li key={n.source_url} className="bg-card rounded-xl border p-4">
            <p className="leading-relaxed">{n.text}</p>
            <a
              href={n.source_url}
              rel="noopener"
              className="text-primary mt-2 inline-block text-sm underline"
            >
              {n.source_name}: {n.source_title}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <EvidenceCards items={await getEvidence(p.evidence, finds)} />
      </div>
    </section>
  );
}
