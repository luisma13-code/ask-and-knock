/**
 * The nine fixed v1 categories, in the order they appear on the site.
 * Adding one means adding it here (and an icon in components/icons.tsx). Each one
 * has a page at /topics/<slug>, where `intro` is the lead and the search description.
 */
export const CATEGORIES = [
  {
    slug: "gods-existence",
    name: "God’s existence",
    intro:
      "Is there a God, and how could we know? Short answers on the evidence from the universe, morality and reason, and what the Bible says about it.",
  },
  {
    slug: "suffering-and-evil",
    name: "Suffering and evil",
    intro:
      "Why would a good God allow pain, evil and disasters? Honest answers from Scripture for hard seasons and hard questions.",
  },
  {
    slug: "the-bible",
    name: "The Bible",
    intro:
      "Can we trust the Bible? Answers on how it was written, copied, collected and translated, and on the questions people raise about it.",
  },
  {
    slug: "jesus-and-the-resurrection",
    name: "Jesus and the resurrection",
    intro:
      "Who was Jesus, and did he really rise from the dead? Answers on the history, the prophecies and who Jesus said he was.",
  },
  {
    slug: "other-religions",
    name: "Other religions",
    intro:
      "How does Christianity compare with other faiths? Answers on other religions, other groups that use the Bible, and whether Jesus is the only way.",
  },
  {
    slug: "science-and-faith",
    name: "Science and faith",
    intro:
      "Do science and faith conflict? Answers on the origins of the universe and life, miracles, the mind and the limits of science.",
  },
  {
    slug: "character-of-god",
    name: "The character of God",
    intro:
      "What is God like? Answers on his justice, love and judgment, and on the hardest passages in the Old and New Testaments.",
  },
  {
    slug: "society-and-politics",
    name: "Society and politics",
    intro:
      "What does the Bible say about today’s debates? Answers on life, justice, government and freedom, with each side named where Bible-believing Christians differ.",
  },
  {
    slug: "hebrew-and-greek-words",
    name: "Hebrew and Greek words",
    intro:
      "What do key Bible words mean in the original languages? Answers that explain Hebrew and Greek words English translations can hide.",
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function categoryName(slug: CategorySlug): string {
  return CATEGORIES.find((c) => c.slug === slug)!.name;
}

export function categoryOrder(slug: CategorySlug): number {
  return CATEGORIES.findIndex((c) => c.slug === slug);
}
