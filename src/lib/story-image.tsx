import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import type { SeasonSlug } from "@/content/seasons";
import { SITE } from "@/lib/site";

/** Stories fill a phone screen: 1080×1920 in every app that has them. */
export const STORY_SIZE = { width: 1080, height: 1920 } as const;

/** The site's dark colors as hex, because images can't use the CSS variables in globals.css. */
const NIGHT = {
  sky: "#0c1222",
  blue: "#19264d",
  text: "#eee7d9",
  light: "#efb055",
  lightTop: "#fee6aa",
  frame: "#323c58",
  step: "#262f47",
  leaf: "#364d86",
  panel: "#455e99",
} as const;

// The drawings are values, not components: ImageResponse only takes plain elements inside an <svg>.

/** The doorway on the home page (src/components/open-door.tsx), smaller and in fixed colors. */
const OPEN_DOOR = (
  <g>
    <path d="M188 230V92a82 82 0 0 1 164 0V230Z" fill={NIGHT.frame} />
    <path d="M202 230V92a68 68 0 0 1 136 0V230Z" fill="url(#light)" />
    <path d="M202 230V92C202 52 232 36 268 46V208Z" fill={NIGHT.leaf} />
    <path d="M214 146V97C214 71 231 59 257 63V137Z" fill={NIGHT.panel} />
    <path d="M214 160L257 150V198L214 212Z" fill={NIGHT.panel} />
    <circle cx="261" cy="146" r="4" fill={NIGHT.lightTop} />
  </g>
);

/** Christmas: the star above the doorway and a manger inside, as on the season's panel. */
const STAR_OVER_MANGER = (
  <g>
    <path d="M194 230V152a76 76 0 0 1 152 0V230Z" fill={NIGHT.frame} />
    <path d="M208 230V152a62 62 0 0 1 124 0V230Z" fill="url(#light)" />
    <path d="M242 200Q270 170 298 200Z" fill="#fffaf0" />
    <path d="M250 218L244 230M290 218L296 230" stroke="#7b5131" strokeWidth="6" />
    <path d="M238 198H302L294 220H246Z" fill="#7b5131" />
    <path d="M270 -22L275 14L305 20L275 26L270 68L265 26L235 20L265 14Z" fill={NIGHT.lightTop} />
  </g>
);

/** What stands in the doorway for a season. Seasons not listed get the open door. */
const SEASON_ART: Partial<Record<SeasonSlug, ReactNode>> = { christmas: STAR_OVER_MANGER };

/**
 * A tall picture of a question, or of a season's heading, to post as a story.
 * Apps cover about the top 250 and bottom 340 pixels with their own buttons, so
 * the heading stays between them and the light below the door is left empty for the
 * link sticker. Only the small address sits at the very bottom, where it may be covered.
 */
export async function storyImage({
  heading,
  kicker,
  season,
}: {
  heading: string;
  kicker: string;
  season?: SeasonSlug;
}) {
  // The site's heading font. ImageResponse can't read the woff2 files next/font uses.
  const font = await readFile(join(process.cwd(), "src/assets/fonts/fraunces-600.woff"));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "250px 80px 0",
        backgroundImage: `linear-gradient(${NIGHT.sky}, ${NIGHT.blue})`,
        color: NIGHT.text,
        fontFamily: "Fraunces",
        textAlign: "center",
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 -440 540 960"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <defs>
          <linearGradient id="light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={NIGHT.lightTop} />
            <stop offset="1" stopColor={NIGHT.light} />
          </linearGradient>
          <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={NIGHT.light} stopOpacity=".6" />
            <stop offset="1" stopColor={NIGHT.light} stopOpacity="0" />
          </linearGradient>
          <radialGradient id="glow">
            <stop offset="0" stopColor={NIGHT.light} stopOpacity=".4" />
            <stop offset="1" stopColor={NIGHT.light} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="270" cy="130" rx="250" ry="190" fill="url(#glow)" />
        {(season && SEASON_ART[season]) ?? OPEN_DOOR}
        <rect x="170" y="230" width="200" height="14" rx="3" fill={NIGHT.step} />
        <path d="M200 244H340L470 520H70Z" fill="url(#spill)" />
      </svg>

      <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 44 }}>
        <svg width="76" height="76" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="15" fill="#23356b" />
          <path d="M17 51H47L54 59H17Z" fill="#9c8150" />
          <path d="M17 51V27a15 15 0 0 1 30 0V51Z" fill="#ffcf70" />
          <path d="M17 51V27C17 18 24 15.5 32 18V46Z" fill="#6480cc" />
          <circle cx="28" cy="33.5" r="2" fill="#ffefc4" />
        </svg>
        {SITE.name}
      </div>
      {/* The text sits in the middle of the space between the logo and the door. */}
      <div
        style={{
          height: 520,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
        }}
      >
        <div
          style={{
            fontSize: 32,
            color: NIGHT.light,
            textTransform: "uppercase",
            letterSpacing: 3,
          }}
        >
          {kicker}
        </div>
        <div style={{ fontSize: heading.length > 50 ? 80 : 98, lineHeight: 1.12 }}>
          {heading.replaceAll("'", "’")}
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 64, fontSize: 28, opacity: 0.6 }}>
        {SITE.url.replace("https://", "")}
      </div>
    </div>,
    {
      ...STORY_SIZE,
      fonts: [{ name: "Fraunces", data: font, weight: 600, style: "normal" }],
      // The default keeps a picture for a year. Five minutes on the server saves redrawing it
      // for every visitor, and a corrected title still shows up soon.
      headers: { "Cache-Control": "public, max-age=0, s-maxage=300" },
    },
  );
}
