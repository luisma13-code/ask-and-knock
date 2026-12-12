import type { Metadata } from "next";
import { showSamplePages } from "@/lib/samples";

/** Keeps every sample page out of search engines. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Demo pages. The notice sits above each one so nobody takes a sample for the real thing. */
export default function SamplesLayout({ children }: LayoutProps<"/samples">) {
  return (
    <>
      {showSamplePages() && (
        <p
          role="note"
          className="bg-highlight-soft text-highlight-foreground border-b border-dashed px-4 py-3 text-center text-sm font-medium"
        >
          Sample page for demonstration. The minister, church, review and giving link are made up.
          No minister has reviewed any answer yet.
        </p>
      )}
      {children}
    </>
  );
}
