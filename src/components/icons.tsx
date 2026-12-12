import { createElement } from "react";
import type { CategorySlug } from "@/content/categories";
import {
  BookOpen,
  CirclePlay,
  Compass,
  Cross,
  FileText,
  Globe,
  HeartCrack,
  Landmark,
  Languages,
  Mic,
  Scale,
  Sparkles,
  Telescope,
  type LucideIcon,
} from "lucide-react";

/** Icon per category slug (falls back to a compass). */
const CATEGORY_ICONS: Record<CategorySlug, LucideIcon> = {
  "gods-existence": Sparkles,
  "suffering-and-evil": HeartCrack,
  "the-bible": BookOpen,
  "jesus-and-the-resurrection": Cross,
  "other-religions": Globe,
  "science-and-faith": Telescope,
  "character-of-god": Scale,
  "society-and-politics": Landmark,
  "hebrew-and-greek-words": Languages,
};

export function categoryIcon(slug: string | null): LucideIcon {
  return (slug && CATEGORY_ICONS[slug as CategorySlug]) || Compass;
}

export const RESOURCE_TYPE_META: Record<
  "article" | "video" | "podcast" | "book",
  { label: string; icon: LucideIcon; unit: string }
> = {
  article: { label: "Article", icon: FileText, unit: "min read" },
  video: { label: "Video", icon: CirclePlay, unit: "min watch" },
  podcast: { label: "Podcast", icon: Mic, unit: "min listen" },
  book: { label: "Book", icon: BookOpen, unit: "min" },
};

/** Renders the icon for a category slug. */
export function CategoryIcon({ slug, className }: { slug: string | null; className?: string }) {
  return createElement(categoryIcon(slug), { className, "aria-hidden": true });
}
