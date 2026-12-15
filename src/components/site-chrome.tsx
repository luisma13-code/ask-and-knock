import { Heart } from "lucide-react";
import Link from "next/link";
import { NavSearch } from "@/components/nav-search";
import { DoorMark } from "@/components/open-door";
import { ThemeToggle } from "@/components/theme-toggle";
import { ThemeVerse } from "@/components/theme-verse";
import { GIVING_NOTICE, NO_ENDORSEMENT } from "@/lib/legal";
import { REVIEW_NOTICE } from "@/lib/review";
import { SITE } from "@/lib/site";
import { listPublishedQuestions } from "@/server/services/questions";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5 rounded-md">
      <DoorMark className="size-9 shrink-0 transition-transform group-hover:scale-105" />
      {/* On narrow phones the name is read out but not shown, so the menu fits on one line. */}
      <span className="font-heading text-lg font-semibold tracking-tight whitespace-nowrap max-[430px]:sr-only">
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
            className="text-muted-foreground hover:bg-secondary hover:text-foreground rounded-full px-2.5 py-2 text-sm font-medium transition-colors max-[359px]:px-1.5 sm:px-4"
          >
            Questions
          </Link>
          <Link
            href="/bible"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground rounded-full px-2.5 py-2 text-sm font-medium transition-colors max-[359px]:px-1.5 sm:px-4"
          >
            {/* Shorter on phones, where the header is tight */}
            <span className="sr-only sm:not-sr-only">Read the </span>Bible
          </Link>
          <Link
            href="/about"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground rounded-full px-2.5 py-2 text-sm font-medium transition-colors max-[359px]:px-1.5 sm:px-4"
          >
            About
          </Link>
          <HeaderSearch />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}

/**
 * The header search box. The question list is small (titles only), so it ships
 * with the page and suggestions appear without a round trip.
 */
async function HeaderSearch() {
  const questions = (await listPublishedQuestions()).map(({ slug, title, categoryName }) => ({
    slug,
    title,
    categoryName,
  }));
  return <NavSearch questions={questions} />;
}

const FOOTER_LINKS = [
  { href: "/about", label: "How answers are made" },
  { href: "/standard", label: "What we believe" },
  { href: "/contact", label: "Contact us" },
  { href: SITE.repo, label: "Contribute on GitHub", external: true },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms of use" },
];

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
          <SupportBox />
          <ul aria-label="Site links" className="space-y-2 pt-2">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                {l.external ? (
                  <a
                    href={l.href}
                    rel="noopener"
                    className="underline underline-offset-4 hover:opacity-100"
                  >
                    {l.label}
                  </a>
                ) : (
                  <Link href={l.href} className="underline underline-offset-4 hover:opacity-100">
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mx-auto w-full max-w-6xl px-4 pb-8 text-xs leading-relaxed opacity-70 sm:px-6">
        {NO_ENDORSEMENT} Answers are general information, not pastoral, legal, medical or
        mental-health advice. {GIVING_NOTICE}
      </p>
    </footer>
  );
}

/** The one place in the footer that asks for support: a gentle invitation, never a pop-up. */
function SupportBox() {
  return (
    <div className="border-night-foreground/20 my-4 rounded-2xl border p-4 text-left opacity-100 md:ml-auto md:max-w-xs">
      <p className="font-medium">Help keep {SITE.name} free</p>
      <p className="mt-1 text-sm opacity-80">
        The best way to give is through Ko-fi. Every gift goes to hosting and upkeep.
      </p>
      <a
        href={SITE.giving}
        rel="noopener"
        className="bg-night-foreground text-night mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
      >
        <Heart className="size-4" aria-hidden />
        Support on Ko-fi
      </a>
      <p className="mt-2 text-xs opacity-70">Not tax-deductible.</p>
    </div>
  );
}
