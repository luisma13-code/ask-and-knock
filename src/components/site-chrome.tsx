import Link from "next/link";
import { DoorMark } from "@/components/open-door";
import { ThemeToggle } from "@/components/theme-toggle";
import { ThemeVerse } from "@/components/theme-verse";
import { REVIEW_NOTICE } from "@/lib/review";
import { SITE } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5 rounded-md">
      <DoorMark className="size-9 shrink-0 transition-transform group-hover:scale-105" />
      <span className="font-heading text-lg font-semibold tracking-tight whitespace-nowrap">
        {SITE.name}
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="border-border/60 bg-background/80 sticky top-0 z-40 border-b backdrop-blur-md">
      <a
        href="#main"
        className="focus:bg-background sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:p-2"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6"
      >
        <Logo />
        <div className="flex items-center sm:gap-1">
          <Link
            href="/questions"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground rounded-full px-2.5 py-2 text-sm font-medium transition-colors sm:px-4"
          >
            Questions
          </Link>
          <Link
            href="/bible"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground rounded-full px-2.5 py-2 text-sm font-medium transition-colors sm:px-4"
          >
            {/* Shorter on phones, where the header is tight */}
            <span className="sr-only sm:not-sr-only">Read the </span>Bible
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-night text-night-foreground mt-24 border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="font-heading flex items-center gap-2.5 text-xl font-semibold">
            <DoorMark className="size-8" />
            {SITE.name}
          </p>
          <ThemeVerse className="max-w-md" />
          <p className="max-w-md text-sm leading-relaxed opacity-80">
            A free library of short answers to hard questions about Christianity. {REVIEW_NOTICE}
          </p>
        </div>
        <div className="space-y-2 text-sm opacity-80 md:text-right">
          <p>We summarize and link. We never copy.</p>
          <p>Free, with no ads.</p>
          <p>
            <Link href="/about" className="underline underline-offset-4 hover:opacity-100">
              How answers are made
            </Link>
          </p>
          <p>
            <Link href="/contact" className="underline underline-offset-4 hover:opacity-100">
              Contact us
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
