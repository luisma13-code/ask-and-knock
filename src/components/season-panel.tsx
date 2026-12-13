import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { MAX_PANEL_QUESTIONS, type SeasonSlug } from "@/content/seasons";
import { cn } from "@/lib/utils";
import type { SeasonData } from "@/server/services/seasons";

/**
 * What each season puts around the doorway. Decorative, so hidden from screen
 * readers. Only the full display has a trim along its top edge.
 */
const DESIGNS: Record<SeasonSlug, { trim?: ReactNode; drawing: ReactNode }> = {
  christmas: { trim: <Garland />, drawing: <StarOverManger /> },
  "martin-luther-king-jr-day": { drawing: <RiverFromDoorway /> },
};

type BannerProps = {
  season: SeasonData["season"];
  /** Small line above the heading. */
  label: string;
  headingLevel: "h1" | "h2";
  children?: ReactNode;
};

/** The box shared by the home page panel and the season's own page. */
export function SeasonBanner(props: BannerProps) {
  return props.season.display === "light" ? <LightBanner {...props} /> : <FullBanner {...props} />;
}

/** A smaller card in the page's own colors, with a teal edge. */
function LightBanner({ season, label, headingLevel: Heading, children }: BannerProps) {
  return (
    <div className="bg-highlight-soft dark:bg-card flex items-center gap-8 rounded-3xl border border-l-[7px] border-l-[#1f7a78] px-5 py-6 sm:px-7">
      <div className="hidden shrink-0 sm:block">{DESIGNS[season.slug].drawing}</div>
      <div className="min-w-0">
        <p className="text-highlight-foreground text-sm font-semibold tracking-wider uppercase">
          {label}
        </p>
        <Heading
          id="season-heading"
          className="mt-1.5 text-2xl leading-tight font-semibold sm:text-3xl"
        >
          {season.heading}
        </Heading>
        <figure className="mt-2">
          <blockquote className="max-w-2xl leading-relaxed">“{season.verse.text}”</blockquote>
          <figcaption className="mt-0.5">
            <Link
              href={season.verse.href}
              className="text-highlight-foreground underline-offset-4 hover:underline"
            >
              {season.verse.reference}
            </Link>
          </figcaption>
        </figure>
        {children}
      </div>
    </div>
  );
}

/** The deep blue box. It is night in both light and dark mode, so the star always shines. */
function FullBanner({ season, label, headingLevel: Heading, children }: BannerProps) {
  const { trim, drawing } = DESIGNS[season.slug];
  return (
    <div className="bg-night text-night-foreground relative isolate overflow-hidden rounded-3xl border">
      {/* Light from the star */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(28rem_20rem_at_88%_0%,var(--door-light),transparent)] opacity-25"
      />
      {trim}
      <div className="px-5 pt-20 pb-9 sm:px-10">
        <div className="flex items-center justify-between gap-10">
          <div className="min-w-0">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wider text-(--door-light) uppercase">
              <span className="arch h-4 w-2.5 bg-(--door-light)" aria-hidden />
              {label}
            </p>
            <Heading
              id="season-heading"
              className="max-w-xl text-3xl leading-[1.12] font-semibold sm:text-[2.5rem]"
            >
              {season.heading}
            </Heading>
            <figure className="mt-5">
              <blockquote className="max-w-xl leading-relaxed opacity-90">
                “{season.verse.text}”
              </blockquote>
              <figcaption className="mt-0.5">
                <Link
                  href={season.verse.href}
                  className="text-(--door-light) underline-offset-4 hover:underline"
                >
                  {season.verse.reference}
                </Link>
              </figcaption>
            </figure>
          </div>
          <div className="mr-8 hidden shrink-0 md:block lg:mr-12">{drawing}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The home page's seasonal section: a verse, a few questions and a link to the rest. */
export function SeasonPanel({ season, questions, className }: SeasonData & { className?: string }) {
  const light = season.display === "light";
  return (
    <section aria-labelledby="season-heading" className={cn(className)}>
      <SeasonBanner
        season={season}
        label={`This ${light ? "week" : "season"}: ${season.name}`}
        headingLevel="h2"
      >
        <ul
          className={
            light ? "mt-4 flex flex-wrap gap-2.5" : "mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {questions.slice(0, MAX_PANEL_QUESTIONS[season.display]).map((q) => (
            <li key={q.id}>
              {light ? (
                <Link
                  href={`/questions/${q.slug}`}
                  className="bg-background hover:border-primary/40 block rounded-3xl border px-4 py-2.5 transition-colors"
                >
                  {q.title}
                </Link>
              ) : (
                <Link
                  href={`/questions/${q.slug}`}
                  className="group border-night-foreground/15 bg-night-foreground/10 hover:bg-night-foreground/15 flex h-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition-colors"
                >
                  <span>{q.title}</span>
                  <ArrowRight
                    className="size-4 shrink-0 text-(--door-light) transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              )}
            </li>
          ))}
        </ul>
        <Link
          href={`/seasons/${season.slug}`}
          className={cn(
            "inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline",
            light ? "text-primary mt-4" : "mt-7 text-(--door-light)",
          )}
        >
          See all {season.name} questions and resources
          <ArrowRight className="size-4 shrink-0" aria-hidden />
        </Link>
      </SeasonBanner>
    </section>
  );
}

const GARLAND_WIDTH = 1152; // the widest the panel gets, in pixels
const SWAG = 248; // distance between the points the garland hangs from
/** Height of the branch at x: high where it hangs, low in between. */
const branchY = (x: number) => Math.round(9 + 15 * Math.abs(Math.sin((Math.PI * (x - 12)) / SWAG)));

/** A pine garland with ornaments along the top edge. Keeps its size and is cropped on small screens. */
function Garland() {
  const sprigs = Array.from({ length: Math.ceil(GARLAND_WIDTH / 14) + 1 }, (_, i) => i * 14);
  const ornaments = Array.from({ length: Math.ceil(GARLAND_WIDTH / 82) }, (_, i) => 42 + i * 82);
  // Each sprig is a roof of two long needles with two short ones under it.
  const needles = (xs: number[]) =>
    xs
      .map((x) => {
        const y = branchY(x);
        return `M${x - 13} ${y + 8}L${x} ${y}L${x + 13} ${y + 8}M${x - 2} ${y + 2}L${x - 7} ${y + 15}M${x + 2} ${y + 2}L${x + 7} ${y + 15}`;
      })
      .join("");
  return (
    <svg
      viewBox={`0 0 ${GARLAND_WIDTH} 48`}
      preserveAspectRatio="xMidYMin slice"
      className="pointer-events-none absolute inset-x-0 top-0 h-12 w-full"
      aria-hidden
      focusable="false"
    >
      <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d={needles(sprigs.filter((_, i) => i % 2 === 1))} stroke="#2f6243" />
        <path d={needles(sprigs.filter((_, i) => i % 2 === 0))} stroke="#437f5c" />
      </g>
      {ornaments.map((x, i) => (
        <circle key={x} cx={x} cy={branchY(x) + 13} r="4.25" fill={i % 2 ? "#cb5440" : "#ffd373"} />
      ))}
    </svg>
  );
}

/** The site's open doorway, with a star above it and a manger inside. */
function StarOverManger() {
  return (
    <svg viewBox="0 0 108 204" className="h-51 w-27" aria-hidden focusable="false">
      <defs>
        <linearGradient id="season-door-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--door-light-top)" />
          <stop offset="1" stopColor="var(--door-light)" />
        </linearGradient>
        <radialGradient id="season-star-glow">
          <stop offset="0" stopColor="var(--door-light-top)" stopOpacity=".8" />
          <stop offset="1" stopColor="var(--door-light-top)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="54" cy="55" r="53" fill="url(#season-star-glow)" />
      <path d="M54 13L59 49L89 55L59 61L54 112L49 61L19 55L49 49Z" fill="var(--door-light-top)" />
      <path d="M17 204V152a37 37 0 0 1 74 0V204Z" fill="#56628f" />
      <path d="M24 204V152a30 30 0 0 1 60 0V204Z" fill="url(#season-door-light)" />
      <path d="M40 189Q54 174 68 189Z" fill="#fffaf0" />
      <path d="M44 198L41 204M64 198L67 204" stroke="#7b5131" strokeWidth="3" />
      <path d="M38 188H70L66 199H42Z" fill="#7b5131" />
    </svg>
  );
}

/** The open doorway at sunrise, with a river flowing out over the step. From Amos 5:24. */
function RiverFromDoorway() {
  return (
    <svg viewBox="0 0 116 138" className="h-34.5 w-29" aria-hidden focusable="false">
      <defs>
        <linearGradient id="season-sunrise" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--door-light-top)" />
          <stop offset="1" stopColor="var(--door-light)" />
        </linearGradient>
        <linearGradient id="season-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fd0cb" />
          <stop offset="1" stopColor="#1f7a78" />
        </linearGradient>
        <clipPath id="season-doorway">
          <path d="M18 124V50a40 40 0 0 1 80 0V124Z" />
        </clipPath>
      </defs>
      <path d="M8 124V50a50 50 0 0 1 100 0V124Z" fill="var(--door-frame)" />
      <g clipPath="url(#season-doorway)">
        <rect width="116" height="124" fill="url(#season-sunrise)" />
        <circle cx="58" cy="58" r="13" fill="#fff8e2" />
        <path d="M0 84Q26 54 52 78Q78 52 116 82V124H0Z" fill="#7d9a6b" />
        <path d="M0 98Q30 78 58 92Q88 76 116 96V124H0Z" fill="#4f7a58" />
      </g>
      <rect y="124" width="116" height="8" rx="3" fill="var(--door-step)" />
      <path
        d="M56 80C70 88 44 96 46 104C48 112 34 116 28 138H96C90 116 74 112 70 104C66 96 78 88 60 80Z"
        fill="url(#season-river)"
      />
      <path
        d="M57 92C52 100 60 108 52 130M65 106C70 114 76 120 78 132"
        fill="none"
        stroke="#e2f4f0"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
