import { BookOpen } from "lucide-react";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5 rounded-md">
      <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-xl shadow-sm transition-transform group-hover:-rotate-6">
        <BookOpen className="size-5" aria-hidden />
      </span>
      <span className="font-heading text-lg font-semibold tracking-tight">Apologetics Hub</span>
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
        <div className="flex items-center gap-1">
          <Link
            href="/questions"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground rounded-full px-3 py-2 text-sm font-medium transition-colors sm:px-4"
          >
            Questions
          </Link>
          <Link
            href="/bible"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground rounded-full px-3 py-2 text-sm font-medium transition-colors sm:px-4"
          >
            Read the Bible
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground mt-24">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="font-heading text-xl font-semibold">Apologetics Hub</p>
          <p className="max-w-md text-sm leading-relaxed opacity-80">
            A free library of trusted answers to hard questions about Christianity. Every resource
            is chosen and checked by a person, credited to its creator, and links back to the
            original ministry.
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
        </div>
      </div>
    </footer>
  );
}
