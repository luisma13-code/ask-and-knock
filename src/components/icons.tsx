import { createElement } from "react";
import {
  BookOpen,
  CirclePlay,
  Compass,
  Cross,
  FileText,
  HeartCrack,
  Mic,
  Scale,
  Sparkles,
  Telescope,
  type LucideIcon,
} from "lucide-react";

/** Icon per category slug (falls back to a compass). */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  god: Sparkles,
  "suffering-and-evil": HeartCrack,
  jesus: Cross,
  "the-bible": BookOpen,
  "science-and-faith": Telescope,
  "religions-and-morality": Scale,
};

export function categoryIcon(slug: string | null): LucideIcon {
  return (slug && CATEGORY_ICONS[slug]) || Compass;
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
