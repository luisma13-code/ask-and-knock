import { describe, expect, it } from "vitest";
import { groupByCategory } from "@/lib/group-by-category";

describe("groupByCategory", () => {
  it("groups in arrival order and puts uncategorized items under Other", () => {
    const groups = groupByCategory([
      { id: 1, categoryName: "Jesus", categorySlug: "jesus" },
      { id: 2, categoryName: "God", categorySlug: "god" },
      { id: 3, categoryName: "Jesus", categorySlug: "jesus" },
      { id: 4, categoryName: null, categorySlug: null },
    ]);
    expect(groups.map((g) => [g.name, g.items.map((i) => i.id)])).toEqual([
      ["Jesus", [1, 3]],
      ["God", [2]],
      ["Other", [4]],
    ]);
  });
});
