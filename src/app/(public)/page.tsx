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
import { cache, Suspense } from "react";
import { BibleLookup } from "@/components/bible-lookup";
import { CategoryIcon } from "@/components/icons";
import { OpenSearchLink } from "@/components/nav-search";
import { OpenDoor } from "@/components/open-door";
import { SeasonPanel } from "@/components/season-panel";
import { SuggestPrompt } from "@/components/suggest-prompt";
import { ThemeVerse } from "@/components/theme-verse";
import { groupByCategory } from "@/lib/group-by-category";
import { REVIEW_NOTICE } from "@/lib/review";
import { SITE, THEME_VERSE } from "@/lib/site";
import { getLibraryOverview } from "@/server/services/library";
import { listPublishedPassageSlugs } from "@/server/services/passages";
import {
  listPublishedQuestions,
  listStartHereQuestions,
  type QuestionSummary,
} from "@/server/services/questions";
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
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#start-here"
                className="bg-primary text-primary-foreground inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-90"
              >
                See the questions
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <OpenSearchLink className="bg-card hover:border-primary/40 inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors">
                <Search className="size-4" aria-hidden />
                Search answered questions
              </OpenSearchLink>
            </div>
          </div>
          <OpenDoor className="mx-auto hidden w-full max-w-[21rem] lg:block" />
        </div>
      </section>

      <CurrentSeason />

      <section
        id="questions"
        aria-labelledby="start-here"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-8 sm:px-6"
      >
        <div className="mb-6 max-w-2xl">
          <h2 id="start-here" className="scroll-mt-24 text-3xl font-semibold sm:text-4xl">
            Start with these questions
          </h2>
          <p className="text-muted-foreground mt-2">
            The questions people bring most often. Each has a short answer, the verses behind it and
            trusted resources to go further.
          </p>
        </div>
        <Suspense fallback={<CardGridSkeleton count={6} height="h-48" />}>
          <StartHere />
        </Suspense>

        <div className="mt-16 mb-6 max-w-2xl">
          <h2 id="topics-heading" className="text-2xl font-semibold sm:text-3xl">
            Every question we’ve answered
          </h2>
          <p className="text-muted-foreground mt-2">Grouped by topic. The library keeps growing.</p>
        </div>
        <Suspense fallback={<CardGridSkeleton count={9} height="h-44" />}>
          <TopicGrid />
        </Suspense>
        <div className="mt-8">
          <SuggestPrompt />
        </div>
      </section>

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
 * Content comes from the files in /content, so these lists only change with a
 * deploy. React's cache() lets the sections below share one read.
 */
const loadQuestions = cache((): Promise<QuestionSummary[]> => listPublishedQuestions());

async function StartHere() {
  const questions = await listStartHereQuestions();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {questions.map((q) => (
        <li key={q.id}>
          <Link
            href={`/questions/${q.slug}`}
            className="group bg-card flex h-full flex-col rounded-2xl border p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            {q.categoryName && (
              <span className="text-highlight-foreground text-xs font-semibold tracking-wider uppercase">
                {q.categoryName}
              </span>
            )}
            <span className="font-heading mt-1 text-xl leading-snug font-semibold">{q.title}</span>
            <span className="text-muted-foreground mt-2 line-clamp-3 text-sm leading-relaxed">
              {q.shortAnswer}
            </span>
            <span className="text-primary mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium">
              Read the answer
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function TopicGrid() {
  const questions = await loadQuestions();

  if (questions.length === 0) {
    return <p className="text-muted-foreground">No published questions yet.</p>;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {groupByCategory(questions).map((group) => {
        return (
          <section
            key={group.slug}
            aria-labelledby={`cat-${group.slug}`}
            className="group/card bg-card flex flex-col rounded-2xl border p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="bg-primary/10 text-primary arch grid size-11 shrink-0 place-items-center">
                <CategoryIcon slug={group.slug} className="size-5" />
              </span>
              <h3 id={`cat-${group.slug}`} className="text-xl font-semibold">
                {group.name}
              </h3>
            </div>
            <ul className="-mx-2 space-y-0.5">
              {group.items.slice(0, TOPIC_PREVIEW).map((q) => (
                <li key={q.id}>
                  <Link
                    href={`/questions/${q.slug}`}
                    className="group/link hover:bg-secondary flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors"
                  >
                    <span>{q.title}</span>
                    <ArrowRight
                      className="text-muted-foreground group-hover/link:text-primary size-4 shrink-0 transition-transform group-hover/link:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
            {group.items.length > TOPIC_PREVIEW && (
              <Link
                href={`/questions#${group.slug}`}
                className="text-primary mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium underline-offset-4 hover:underline"
              >
                All {group.items.length} questions
                <span className="sr-only"> about {group.name}</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Questions shown per topic card; the rest are a click away on /questions. */
const TOPIC_PREVIEW = 5;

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
  const shown = ministries.slice(0, 8);

  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="scripture-heading"
          className="bg-card flex min-w-0 flex-col rounded-2xl border p-6 shadow-sm"
        >
          <SeekHeading id="scripture-heading" icon={BookOpenText}>
            Scripture
          </SeekHeading>
          <p className="text-muted-foreground mt-2 leading-relaxed">
            Every answer quotes its verses in full, and {passages.length} passages have their own
            page with the verses around them and short study notes. Or read any chapter of the
            Bible.
          </p>
          <div className="mt-5">
            <BibleLookup />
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
            Answers point to articles, videos and books from ministries that hold to the Nicene
            Creed and treat Scripture as the final authority. We summarize and link; the full
            teaching is on their sites.
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {counts
              .filter(([n]) => n > 0)
              .map(([n, label]) => (
                <div key={label} className="bg-background rounded-xl border px-3 py-2">
                  <dt className="text-muted-foreground text-xs">{label}</dt>
                  <dd className="font-heading text-2xl font-semibold">{n}</dd>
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
          <SeekLink href="/standard#approved">See every ministry we use, and why</SeekLink>
        </section>
      </div>

      {evidence.length > 0 && (
        <section aria-labelledby="history-heading" className="mt-12">
          <SeekHeading id="history-heading" icon={Landmark}>
            Evidence from history
          </SeekHeading>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Inscriptions, manuscripts and ancient writers that touch the Bible’s story: what each
            find shows, and what it can’t.
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {evidence.map((e) => (
              <li key={e.slug} className="bg-card flex flex-col rounded-2xl border p-5 shadow-sm">
                <p className="text-muted-foreground text-xs">
                  {[EVIDENCE_KIND[e.kind], e.date].join(" · ")}
                </p>
                <h4 className="font-heading mt-1 text-lg font-semibold">{e.name}</h4>
                <dl className="mt-2 space-y-2 text-sm leading-relaxed">
                  <div>
                    <dt className="font-semibold">What it shows</dt>
                    <dd>{e.shows}</dd>
                  </div>
                  <div className="border-highlight border-l-2 pl-3">
                    <dt className="font-semibold">What it doesn’t show</dt>
                    <dd className="text-muted-foreground">{e.doesNotShow}</dd>
                  </div>
                </dl>
                {e.citedIn && (
                  <Link
                    href={e.citedIn.href}
                    className="text-primary mt-auto inline-flex items-start gap-1 pt-4 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    <span>
                      <span className="sr-only">{e.name}: </span>
                      {e.citedIn.label}
                    </span>
                    <ArrowRight className="mt-0.5 size-4 shrink-0" aria-hidden />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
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

const EVIDENCE_KIND = {
  inscription: "Inscription",
  manuscript: "Manuscript",
  ancient_writing: "Ancient writing",
} as const;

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
