import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  HandHeart,
  Landmark,
  Library,
  MessagesSquare,
  Search,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { BibleLookup } from "@/components/bible-lookup";
import { OpenSearchLink } from "@/components/nav-search";
import { OpenDoor } from "@/components/open-door";
import { SeasonPanel } from "@/components/season-panel";
import { ThemeVerse } from "@/components/theme-verse";
import { REVIEW_NOTICE } from "@/lib/review";
import { SITE, THEME_VERSE } from "@/lib/site";
import { getLibraryOverview } from "@/server/services/library";
import { listPublishedPassageSlugs } from "@/server/services/passages";
import { listPublishedQuestions, listStartHereQuestions } from "@/server/services/questions";
import { getCurrentSeason } from "@/server/services/seasons";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const PROMISES = [
  {
    icon: Users,
    title: "Credited to its creator",
    text: "Each item names the author and ministry behind it.",
  },
  {
    icon: Library,
    title: "Links to the original",
    text: "We write a short summary and send you to the source.",
  },
];

/** The "Knock" section: ways to go further than reading an answer here. */
const NEXT_STEPS = [
  {
    icon: BookOpenText,
    title: "Read it for yourself",
    text: "Meet Jesus in the words of people who knew him. The Gospel of John is a good place to begin.",
    link: { href: "/bible/john/1", label: "Start with John 1" },
    external: null,
  },
  {
    icon: HandHeart,
    title: "Ask God",
    text: "Jesus was talking about prayer when he said these words. You can tell God honestly what you doubt and what you hope for.",
    link: { href: THEME_VERSE.href, label: "Read Matthew 7:7 in context" },
    external: null,
  },
  {
    icon: MessagesSquare,
    title: "Talk with someone",
    text: "Take your question to a pastor, a local church or a Christian you trust. A conversation can go where a web page can’t.",
    link: null,
    external: {
      href: "https://www.churchfinder.com/",
      label: "Find a church on Church Finder",
      note: "Church Finder is a separate website, and Ask & Knock doesn’t endorse the churches it lists. Read a church’s statement of faith before you visit.",
    },
  },
];

/**
 * The page follows the verse the site is named after: Ask (the questions we
 * have answered), Seek (Scripture, trusted resources and evidence from
 * history), Knock (next steps beyond this site). Search lives in the header.
 */
export default function HomePage() {
  return (
    <>
      <section aria-labelledby="ask" className="relative z-10">
        {/* Light from the doorway */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45rem_32rem_at_85%_35%,var(--highlight-soft),transparent_75%)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-x-12 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_21rem]">
          {/* min-w-0 lets this column shrink on small phones instead of widening the page. */}
          <div className="min-w-0">
            <StepLabel>Ask</StepLabel>
            <h1
              id="ask"
              className="text-[clamp(1.75rem,9vw,2.25rem)] leading-[1.1] font-semibold sm:text-6xl"
            >
              Bring your hard questions.{" "}
              <span className="text-primary relative whitespace-nowrap">
                The door is open.
                <span
                  aria-hidden
                  className="bg-highlight/40 absolute inset-x-0 bottom-1 -z-10 h-3 rounded-full"
                />
              </span>
            </h1>
            <ThemeVerse className="text-muted-foreground mt-6 max-w-xl text-lg" />
            <p className="mt-4 max-w-xl leading-relaxed">
              <strong className="font-semibold">What is {SITE.name}?</strong> A free library of
              short, cited answers to hard questions about Christianity, with links to trusted
              ministries.{" "}
              <Link
                href="/about"
                className="text-primary inline-flex items-center gap-1 font-medium whitespace-nowrap underline-offset-4 hover:underline"
              >
                Learn more<span className="sr-only"> about {SITE.name}</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </p>
            <Suspense fallback={<div className="mt-8 h-80" />}>
              <StartHere />
            </Suspense>
          </div>
          <OpenDoor className="mx-auto hidden w-full max-w-[21rem] lg:block" />
        </div>
      </section>

      <CurrentSeason />

      <section
        id="seek"
        aria-labelledby="seek-heading"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-20 sm:px-6"
      >
        <div className="mb-8 max-w-2xl">
          <StepLabel>Seek</StepLabel>
          <h2 id="seek-heading" className="text-3xl font-semibold sm:text-4xl">
            Go to the sources
          </h2>
          <p className="text-muted-foreground mt-2">
            Every answer rests on Scripture, trusted teachers and the record of history. Look at
            them for yourself.
          </p>
        </div>
        <Suspense fallback={<CardGridSkeleton count={2} height="h-64" />}>
          <SeekSources />
        </Suspense>
      </section>

      <section aria-labelledby="knock-heading" className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <StepLabel>Knock</StepLabel>
          <h2 id="knock-heading" className="text-3xl font-semibold sm:text-4xl">
            Take the next step
          </h2>
          <p className="text-muted-foreground mt-2">
            An answer on a screen is only a beginning. Here is where to go from here.
          </p>
        </div>
        <ul className="grid gap-5 md:grid-cols-3">
          {NEXT_STEPS.map(({ icon: Icon, title, text, link, external }) => (
            <li
              key={title}
              className="bg-night text-night-foreground flex flex-col rounded-2xl border p-6"
            >
              <span className="arch bg-night-foreground/10 grid size-11 place-items-center">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-xl font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed opacity-85">{text}</p>
              {link && (
                <Link
                  href={link.href}
                  className="mt-auto inline-flex items-center gap-1.5 pt-4 font-medium underline-offset-4 hover:underline"
                >
                  {link.label}
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </Link>
              )}
              {external && (
                <div className="mt-auto pt-4">
                  <a
                    href={external.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
                  >
                    {external.label}
                    <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                  <p className="mt-2 text-sm leading-relaxed opacity-85">{external.note}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="How this site works" className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <ul className="grid gap-4 sm:grid-cols-2">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="bg-card flex gap-4 rounded-2xl border p-5">
              <span className="arch bg-highlight-soft text-highlight-foreground grid size-10 shrink-0 place-items-center">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-muted-foreground mt-1 text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed">
          {REVIEW_NOTICE}
        </p>
      </section>
    </>
  );
}

/**
 * The seasonal panel, or nothing out of season. "use cache" with the "hours"
 * profile re-renders this at most once an hour, so a season starts and ends by
 * itself without a redeploy while the page stays as fast as a static one.
 */
async function CurrentSeason() {
  "use cache";
  cacheLife("hours");
  const current = await getCurrentSeason();
  if (!current) return null;
  return <SeasonPanel {...current} className="mx-auto max-w-6xl px-4 pt-2 pb-4 sm:px-6" />;
}

/** "Ask", "Seek" or "Knock" above a section heading. */
function StepLabel({ children }: { children: string }) {
  return (
    <p className="text-highlight-foreground mb-3 flex items-center gap-2 text-sm font-semibold tracking-wider uppercase">
      <span className="arch bg-highlight h-4 w-2.5" aria-hidden />
      {children}
    </p>
  );
}

/**
 * Ask: a box with how many questions we have answered and the ones people
 * bring most often. Counts come from the content files, so they grow with
 * every deploy that adds a question.
 */
async function StartHere() {
  const [questions, all] = await Promise.all([listStartHereQuestions(), listPublishedQuestions()]);
  const topics = new Set(all.map((q) => q.categorySlug)).size;
  const counts = [
    [all.length, "questions answered"],
    [topics, "topics"],
  ] as const;
  return (
    <section
      aria-labelledby="start-here"
      className="bg-card mt-8 max-w-xl rounded-2xl border p-6 shadow-sm"
    >
      <h2 id="start-here" className="flex items-center gap-3 text-xl font-semibold">
        <span className="bg-primary/10 text-primary arch grid size-11 shrink-0 place-items-center">
          <MessagesSquare className="size-5" aria-hidden />
        </span>
        Start with a question people often ask
      </h2>
      <dl className="mt-5 grid grid-cols-2 gap-2">
        {counts.map(([n, label]) => (
          <div key={label} className="bg-background rounded-xl border px-3 py-1.5">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="font-heading text-xl font-semibold">{n}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-5 flex flex-wrap gap-2 text-sm">
        {questions.map((q) => (
          <li key={q.id}>
            <Link
              href={`/questions/${q.slug}`}
              className="bg-background hover:border-primary/40 inline-block rounded-full border px-3 py-1 transition-colors"
            >
              {q.title}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href="/questions"
          className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
        >
          See all {all.length} questions
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <OpenSearchLink className="bg-background hover:border-primary/40 inline-flex h-10 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors">
          <Search className="size-4" aria-hidden />
          Search answered questions
        </OpenSearchLink>
      </div>
    </section>
  );
}

/** Seek: Scripture and the resources side by side, then the finds from history. */
async function SeekSources() {
  const [{ resourceCounts, ministries, evidence }, passages] = await Promise.all([
    getLibraryOverview(),
    listPublishedPassageSlugs(),
  ]);
  const counts = [
    [resourceCounts.video, "videos"],
    [resourceCounts.article, "articles"],
    [resourceCounts.book, "books"],
    [resourceCounts.podcast, "podcasts"],
  ] as const;
  const shown = ministries.slice(0, 6);

  return (
    <>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <section
          aria-labelledby="scripture-heading"
          className="bg-card flex min-w-0 flex-col rounded-2xl border p-6 shadow-sm"
        >
          <SeekHeading id="scripture-heading" icon={BookOpenText}>
            Scripture
          </SeekHeading>
          <p className="text-muted-foreground mt-2 leading-relaxed">
            Every answer quotes its verses in full. Read them in context, with study notes on{" "}
            {passages.length} passages.
          </p>
          <div className="mt-5">
            <BibleLookup compact />
          </div>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {SCRIPTURE_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="bg-background hover:border-primary/40 inline-block rounded-full border px-3 py-1 transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <SeekLink href="/bible">Browse all 66 books</SeekLink>
        </section>

        <section
          aria-labelledby="resources-heading"
          className="bg-card flex min-w-0 flex-col rounded-2xl border p-6 shadow-sm"
        >
          <SeekHeading id="resources-heading" icon={Library}>
            Trusted resources
          </SeekHeading>
          <p className="text-muted-foreground mt-2 leading-relaxed">
            Articles, videos and books from ministries that hold to the Nicene Creed and to
            Scripture as the final authority.
          </p>
          <dl className="mt-5 grid grid-cols-4 gap-2">
            {counts
              .filter(([n]) => n > 0)
              .map(([n, label]) => (
                <div key={label} className="bg-background rounded-xl border px-2 py-1.5">
                  <dt className="text-muted-foreground text-xs">{label}</dt>
                  <dd className="font-heading text-xl font-semibold">{n}</dd>
                </div>
              ))}
          </dl>
          <p className="mt-5 text-sm font-medium">From ministries such as</p>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {shown.map((name) => (
              <li key={name} className="bg-highlight-soft rounded-full px-3 py-1">
                {name}
              </li>
            ))}
            {ministries.length > shown.length && (
              <li className="text-muted-foreground px-1 py-1">
                and {ministries.length - shown.length} more
              </li>
            )}
          </ul>
          <SeekLink href="/standard#approved">Every ministry we use, and why</SeekLink>
        </section>

        <section
          aria-labelledby="history-heading"
          className="bg-card flex min-w-0 flex-col rounded-2xl border p-6 shadow-sm"
        >
          <SeekHeading id="history-heading" icon={Landmark}>
            Evidence from history
          </SeekHeading>
          <p className="text-muted-foreground mt-2 leading-relaxed">
            Inscriptions, manuscripts and ancient writers that touch the Bible’s story. Each answer
            shows what a find supports, and what it can’t.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2 text-sm">
            {evidence.map((e) =>
              e.citedIn ? (
                <li key={e.slug}>
                  <Link
                    href={e.citedIn.href}
                    className="bg-background hover:border-primary/40 inline-block rounded-full border px-3 py-1 transition-colors"
                  >
                    {e.name}
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
          <SeekLink href="/questions/does-archaeology-support-the-bible">
            Does archaeology support the Bible?
          </SeekLink>
        </section>
      </div>
    </>
  );
}

const SCRIPTURE_LINKS = [
  { href: "/bible/john/1", label: "John 1" },
  { href: "/bible/psalms/23", label: "Psalm 23" },
  { href: "/bible/genesis/1", label: "Genesis 1" },
  { href: "/bible/romans/8", label: "Romans 8" },
  { href: "/bible/1-corinthians/15", label: "1 Corinthians 15" },
];

function SeekHeading({
  id,
  icon: Icon,
  children,
}: {
  id: string;
  icon: typeof Library;
  children: string;
}) {
  return (
    <h3 id={id} className="flex items-center gap-3 text-xl font-semibold">
      <span className="bg-primary/10 text-primary arch grid size-11 shrink-0 place-items-center">
        <Icon className="size-5" aria-hidden />
      </span>
      {children}
    </h3>
  );
}

function SeekLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="text-primary mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium underline-offset-4 hover:underline"
    >
      {children}
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

function CardGridSkeleton({ count, height }: { count: number; height: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`bg-card ${height} animate-pulse rounded-2xl border`} />
      ))}
    </div>
  );
}
