import "server-only";
import { readPublishers } from "@/server/content/files";

/** The publishers shown on the standard page, grouped by what each may be used for. */
export async function listPublishersByKind() {
  const all = readPublishers().toSorted((a, b) => a.name.localeCompare(b.name));
  const of = (kind: (typeof all)[number]["kind"]) => all.filter((p) => p.kind === kind);
  return {
    approved: of("approved"),
    reference: of("reference"),
    museum: of("museum"),
    otherView: of("other_view"),
    ownTeaching: of("own_teaching"),
  };
}
