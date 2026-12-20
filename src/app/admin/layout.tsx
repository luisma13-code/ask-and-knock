import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageLoadingSpace } from "@/components/page-loading";
import { adminEnabled } from "@/server/admin/supabase";

export const metadata: Metadata = {
  title: "Drafts",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Off on previews and without a database, where it answers like any missing page. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  if (!adminEnabled()) notFound();
  return <Suspense fallback={<PageLoadingSpace />}>{children}</Suspense>;
}
