import { ArrowUpRight, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { contactHref } from "@/lib/contact";
import { requireSamplePages } from "@/lib/samples";
import { SITE } from "@/lib/site";
import { SAMPLE_MINISTER as minister } from "../sample-minister";

export const metadata: Metadata = {
  title: "About the ministers (sample)",
  alternates: { canonical: "/samples/ministers" },
};

export default function SampleMinistersPage() {
  requireSamplePages();
  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">About the ministers</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        Licensed ministers will check the answers on {SITE.name} against their sources and
        Scripture. Each one will be introduced here.
      </p>

      <section
        id={minister.id}
        aria-labelledby={`${minister.id}-name`}
        className="bg-card mt-10 scroll-mt-24 rounded-2xl border p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center gap-4">
          <span className="bg-primary/10 text-primary grid size-16 shrink-0 place-items-center rounded-full">
            <UserRound className="size-8" aria-hidden />
          </span>
          <div>
            <h2 id={`${minister.id}-name`} className="text-2xl font-semibold">
              {minister.name}
            </h2>
            <p className="text-muted-foreground">{minister.role}</p>
          </div>
        </div>
        <p className="mt-5 leading-relaxed">{minister.bio}</p>

        <h3 className="mt-6 text-lg font-semibold">Answers reviewed</h3>
        <p className="mt-1">
          <Link
            href="/samples/reviewed-answer"
            className="text-primary underline underline-offset-4"
          >
            Why did Jesus have to die? (sample review)
          </Link>
        </p>

        <div className="mt-6 border-t pt-6">
          <h3 className="text-lg font-semibold">Give to this minister</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Gifts would go straight to the minister or their church through their own giving page,
            not through this site.
          </p>
          <a
            href={minister.givingUrl}
            rel="noopener"
            className="bg-primary text-primary-foreground mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
          >
            Give to this minister (sample link)
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      </section>

      <section aria-labelledby="join" className="mt-10">
        <h2 id="join" className="text-2xl font-semibold">
          Are you a minister?
        </h2>
        <p className="mt-2 leading-relaxed">
          We are looking for ministers to review and edit answers.{" "}
          <Link href={contactHref("review")} className="text-primary underline underline-offset-4">
            Offer to help
          </Link>{" "}
          or{" "}
          <Link
            href={contactHref("feedback")}
            className="text-primary underline underline-offset-4"
          >
            send us feedback
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
