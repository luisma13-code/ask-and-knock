/** Groups questions under their category, keeping the order they arrive in. */
export function groupByCategory<
  T extends { categoryName: string | null; categorySlug: string | null },
>(items: readonly T[]): Array<{ name: string; slug: string; items: T[] }> {
  const groups = new Map<string, { name: string; slug: string; items: T[] }>();
  for (const item of items) {
    const slug = item.categorySlug ?? "other";
    const group = groups.get(slug) ?? { name: item.categoryName ?? "Other", slug, items: [] };
    group.items.push(item);
    groups.set(slug, group);
  }
  return [...groups.values()];
}
