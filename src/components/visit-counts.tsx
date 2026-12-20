"use client";

import { Analytics } from "@vercel/analytics/next";

/**
 * Cookie-free page view counts. Collects nothing until Web Analytics is turned on in Vercel.
 * The owner's private page is left out.
 */
export function VisitCounts() {
  return (
    <Analytics
      beforeSend={(event) => (new URL(event.url).pathname.startsWith("/admin") ? null : event)}
    />
  );
}
