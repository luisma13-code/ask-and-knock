import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  HandHeart,
  Library,
  MessagesSquare,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { cache, Suspense } from "react";
import { CategoryIcon } from "@/components/icons";
import { OpenDoor } from "@/components/open-door";
import { SearchBox } from "@/components/search-box";
import { SeasonPanel } from "@/components/season-panel";
import { ThemeVerse } from "@/components/theme-verse";
import { groupByCategory } from "@/lib/group-by-category";
import { REVIEW_NOTICE } from "@/lib/review";
import { SITE, THEME_VERSE } from "@/lib/site";
import { listPublishedQuestions, type QuestionSummary } from "@/server/services/questions";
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
 * The page follows the verse the site is named after: Ask (search),
 * Seek (browse by topic), Knock (next steps beyond this site).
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
            <div className="mt-8 w-full max-w-xl">
              <SearchBox />
            </div>
            <Suspense fallback={<div className="mt-5 h-8" />}>
              <PopularQuestions />
            </Suspense>
          </div>
          <OpenDoor className="mx-auto hidden w-full max-w-[21rem] lg:block" />
        </div>
      </section>

      <CurrentSeason />

      <section
        id="questions"
        aria-labelledby="questions-heading"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-12 sm:px-6"
      >
        <div className="mb-8 max-w-2xl">
          <StepLabel>Seek</StepLabel>
          <h2 id="questions-heading" className="text-3xl font-semibold sm:text-4xl">
            Explore by topic
          </h2>
          <p className="text-muted-foreground mt-2">
            Read a short answer, then follow a few trusted articles, videos and books to the
            ministries that made them.
          </p>
        </div>
        <Suspense fallback={<TopicGridSkeleton />}>
          <TopicGrid />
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
 * deploy. React's cache() lets both sections below share one read.
 */
const loadQuestions = cache((): Promise<QuestionSummary[]> => listPublishedQuestions());

async function PopularQuestions() {
  const questions = await loadQuestions();
  if (!questions.length) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">Popular:</span>
      {questions.slice(0, 3).map((q) => (
        <Link
          key={q.id}
          href={`/questions/${q.slug}`}
          className="bg-card/70 hover:border-primary/40 hover:bg-card rounded-full border px-3 py-1 transition-colors"
        >
          {q.title}
        </Link>
      ))}
    </div>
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
              {group.items.map((q) => (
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
          </section>
        );
      })}
    </div>
  );
}

function TopicGridSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="bg-card h-44 animate-pulse rounded-2xl border" />
      ))}
    </div>
  );
}
