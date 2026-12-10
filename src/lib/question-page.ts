/**
 * Pure helpers for building a question page. No database access here, so these
 * are easy to unit test (see tests/unit/question-page.test.ts).
 */

export const RESOURCE_ROLES = ["start_here", "go_deeper", "objection", "other_view"] as const;
export type ResourceRole = (typeof RESOURCE_ROLES)[number];

/** Section headings shown on the question page, in page order. */
export const ROLE_LABELS: Record<ResourceRole, string> = {
  start_here: "Start here",
  go_deeper: "Go deeper",
  objection: "Common objections",
  other_view: "Other perspectives",
};

export type Ranked = { role: ResourceRole; rank: number };

export type GroupedByRole<T> = {
  startHere: T | null;
  goDeeper: T[];
  objection: T[];
  otherView: T[];
};

/**
 * Splits a question's linked resources into page sections, ordered by rank.
 * If more than one "Start here" sneaks in, the lowest rank wins and the rest
 * are shown under "Go deeper" so nothing silently disappears.
 */
export function groupByRole<T extends Ranked>(items: readonly T[]): GroupedByRole<T> {
  const sorted = [...items].sort((a, b) => a.rank - b.rank);
  const starts = sorted.filter((i) => i.role === "start_here");

  return {
    startHere: starts[0] ?? null,
    goDeeper: [...starts.slice(1), ...sorted.filter((i) => i.role === "go_deeper")],
    objection: sorted.filter((i) => i.role === "objection"),
    otherView: sorted.filter((i) => i.role === "other_view"),
  };
}
