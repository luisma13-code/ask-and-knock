/**
 * The nine fixed v1 categories, in the order they appear on the site.
 * Adding one means adding it here (and an icon in components/icons.tsx).
 */
export const CATEGORIES = [
  { slug: "gods-existence", name: "God’s existence" },
  { slug: "suffering-and-evil", name: "Suffering and evil" },
  { slug: "the-bible", name: "The Bible" },
  { slug: "jesus-and-the-resurrection", name: "Jesus and the resurrection" },
  { slug: "other-religions", name: "Other religions" },
  { slug: "science-and-faith", name: "Science and faith" },
  { slug: "character-of-god", name: "The character of God" },
  { slug: "society-and-politics", name: "Society and politics" },
  { slug: "hebrew-and-greek-words", name: "Hebrew and Greek words" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function categoryName(slug: CategorySlug): string {
  return CATEGORIES.find((c) => c.slug === slug)!.name;
}

export function categoryOrder(slug: CategorySlug): number {
  return CATEGORIES.findIndex((c) => c.slug === slug);
}
