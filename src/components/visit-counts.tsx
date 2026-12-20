"use client";

import { Analytics } from "@vercel/analytics/next";

/**
 * Cookie-free page view counts. Collects nothing until Web Analytics is turned on in Vercel.
 * The private page is left out: its sign-in link carries a one-time code in the address.
 */
export function VisitCounts() {
  return (
    <Analytics
      beforeSend={(event) => (new URL(event.url).pathname.startsWith("/admin") ? null : event)}
    />
  );
}
