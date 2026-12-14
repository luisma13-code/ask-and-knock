import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { JsonLd } from "@/components/json-ld";
import { PageLoading } from "@/components/page-loading";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { SITE } from "@/lib/site";
import { siteStructuredData } from "@/lib/structured-data";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Warm serif for headings.
const fraunces = Fraunces({ variable: "--font-serif", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: {
    default: `${SITE.name}: hard questions about Christianity`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: { type: "website", siteName: SITE.name, locale: "en_US", url: "/" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
      // The script below may add data-theme before React starts, which is expected.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <JsonLd data={siteStructuredData()} />
      </head>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Suspense>
          <PageLoading />
        </Suspense>
        {/* Cookie-free page view counts. Collects nothing until Web Analytics is turned on in Vercel. */}
        <Analytics />
      </body>
    </html>
  );
}
