import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

/** Size and type for every share preview (Open Graph). 1200×630 is what most apps expect. */
export const SHARE_IMAGE = {
  size: { width: 1200, height: 630 },
  contentType: "image/png",
} as const;

// The site's heading font, read once. ImageResponse can't use the woff2 files next/font downloads.
const headingFont = readFileSync(join(process.cwd(), "src/assets/fonts/fraunces-600.woff"));

/**
 * The picture shown when a page is shared on social media or in a chat app:
 * the door logo, a heading and the site address, in the site's night colors.
 * The small line above the heading is optional.
 */
export function shareImage({ heading, kicker }: { heading: string; kicker?: string }) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#16213f",
        color: "#f7f1e3",
        fontFamily: "Fraunces",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <svg width="88" height="88" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="15" fill="#23356b" />
          <path d="M17 51H47L54 59H17Z" fill="#9c8150" />
          <path d="M17 51V27a15 15 0 0 1 30 0V51Z" fill="#ffcf70" />
          <path d="M17 51V27C17 18 24 15.5 32 18V46Z" fill="#6480cc" />
          <circle cx="28" cy="33.5" r="2" fill="#ffefc4" />
        </svg>
        <span style={{ fontSize: 40 }}>{SITE.name}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {kicker && (
          <span
            style={{ fontSize: 28, color: "#ffcf70", textTransform: "uppercase", letterSpacing: 2 }}
          >
            {kicker}
          </span>
        )}
        <span style={{ fontSize: heading.length > 60 ? 68 : 80, lineHeight: 1.1 }}>
          {heading.replaceAll("'", "’")}
        </span>
      </div>
      <span style={{ fontSize: 28, opacity: 0.75 }}>{SITE.url.replace("https://", "")}</span>
    </div>,
    {
      ...SHARE_IMAGE.size,
      fonts: [{ name: "Fraunces", data: headingFont, weight: 600, style: "normal" }],
    },
  );
}
