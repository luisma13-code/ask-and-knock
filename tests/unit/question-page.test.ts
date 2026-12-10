import { describe, expect, it } from "vitest";
import { groupByRole, type Ranked } from "@/lib/question-page";

type Item = Ranked & { id: string };
const item = (id: string, role: Item["role"], rank = 0): Item => ({ id, role, rank });

describe("groupByRole", () => {
  it("puts each resource in its section, ordered by rank", () => {
    const grouped = groupByRole([
      item("b", "go_deeper", 2),
      item("s", "start_here"),
      item("a", "go_deeper", 1),
      item("o", "objection"),
      item("v", "other_view"),
    ]);

    expect(grouped.startHere?.id).toBe("s");
    expect(grouped.goDeeper.map((i) => i.id)).toEqual(["a", "b"]);
    expect(grouped.objection.map((i) => i.id)).toEqual(["o"]);
    expect(grouped.otherView.map((i) => i.id)).toEqual(["v"]);
  });

  it("returns null when there is no Start here resource", () => {
    expect(groupByRole([item("a", "go_deeper")]).startHere).toBeNull();
  });

  it("keeps extra Start here resources visible under Go deeper", () => {
    const grouped = groupByRole([item("s2", "start_here", 1), item("s1", "start_here", 0)]);
    expect(grouped.startHere?.id).toBe("s1");
    expect(grouped.goDeeper.map((i) => i.id)).toEqual(["s2"]);
  });
});
