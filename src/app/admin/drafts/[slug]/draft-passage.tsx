import { EvidenceCards } from "@/components/evidence-cards";
import { PassageVerses } from "@/components/passage-verses";
import type { EvidenceFile, PassageFile } from "@/content/schema";
import { getEvidence } from "@/server/services/evidence";

/** A passage page that will go live with the question. */
export async function DraftPassage({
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
      <p className="text-muted-foreground mt-2 text-sm">Berean Standard Bible</p>
      <div className="mt-6">
        <PassageVerses verses={p.passage_verses} focusVerses={p.focus_verses} />
      </div>
      <ul className="mt-6 space-y-4">
        {p.study_notes.map((n) => (
          <li key={n.source_url} className="bg-card rounded-xl border p-4">
            <p className="leading-relaxed">{n.text}</p>
            <a
              href={n.source_url}
              rel="noopener"
              className="text-primary decoration-highlight mt-2 inline-block text-sm underline underline-offset-4 hover:decoration-2"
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
