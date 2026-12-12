import Link from "next/link";
import { THEME_VERSE } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Matthew 7:7, quoted in full, with a link to read it in context. */
export function ThemeVerse({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <blockquote className="font-heading leading-relaxed text-balance italic">
        “{THEME_VERSE.text}”
      </blockquote>
      <figcaption className={cn("mt-1.5 text-sm font-medium")}>
        <Link href={THEME_VERSE.href} className="underline-offset-4 hover:underline">
          {THEME_VERSE.reference}
        </Link>
      </figcaption>
    </figure>
  );
}
