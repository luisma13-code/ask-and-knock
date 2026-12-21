import "server-only";
import { listPublishers } from "@/server/content/source";

/** The publishers shown on the standard page, grouped by what each may be used for. */
export async function listPublishersByKind() {
  const all = (await listPublishers()).toSorted((a, b) => a.name.localeCompare(b.name));
  const of = (kind: (typeof all)[number]["kind"]) => all.filter((p) => p.kind === kind);
  return {
    approved: of("approved"),
    reference: of("reference"),
    museum: of("museum"),
    otherView: of("other_view"),
    ownTeaching: of("own_teaching"),
  };
}
