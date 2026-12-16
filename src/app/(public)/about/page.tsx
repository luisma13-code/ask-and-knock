import { ArrowRight, Heart } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ThemeVerse } from "@/components/theme-verse";
import { contactHref } from "@/lib/contact";
import { GIVING_NOTICE } from "@/lib/legal";
import { CHECKED_LINE, NOT_REVIEWED } from "@/lib/review";
import { showSamplePages } from "@/lib/samples";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `What the name ${SITE.name} means, what we believe, and how we choose sources and write answers.`,
  alternates: { canonical: "/about" },
};

/** A short, plain page on what we believe, what the name means, how answers are sourced and checked. The minister-review story shows only with the demo flag. */
export default function AboutPage() {
  const demo = showSamplePages();
  return (
    <div className="mx-auto max-w-2xl px-4 pt-14 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">About {SITE.name}</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        A free, non-commercial library for people with hard questions about Christianity, whether
        you are a seeker, a skeptic or a believer. There are no ads and no accounts.
      </p>

      <div className="mt-10 space-y-10 leading-relaxed [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_p+p]:mt-3">
        <section aria-labelledby="believe" className="bg-card rounded-2xl border p-6 shadow-sm">
          <h2 id="believe">What we believe</h2>
          <p>
            We hold to the historic Christian faith: one God in three persons, Jesus Christ fully
            God and fully man, and salvation by grace through faith in him. The Bible is God&rsquo;s
            word and our final authority. Every ministry we use to support an answer is checked
            against this standard.
          </p>
          <Link
            href="/standard"
            className="bg-primary text-primary-foreground mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
          >
            Read what we believe
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </section>

        <section aria-labelledby="name">
          <h2 id="name">Why “{SITE.name}”</h2>
          <ThemeVerse className="border-highlight bg-card my-5 rounded-2xl border-l-4 p-6 text-lg shadow-sm" />
          <p>
            Jesus said this while teaching people how to pray, so the promise is God&rsquo;s, not
            ours. He was inviting them to bring God what they need and to keep coming. He compares
            God to a good father, who wouldn&rsquo;t hand his child a stone when the child asks for
            bread.
          </p>
          <p>
            We think that invitation has room for honest questions too. Doubts don&rsquo;t have to
            be hidden, and asking isn&rsquo;t a lack of faith. The site follows the three words:{" "}
            <strong>ask</strong> your question in the search box, <strong>seek</strong> by exploring
            topics and their sources, and <strong>knock</strong> by taking a next step, such as
            reading a Gospel, praying, or talking with a local church.
          </p>
        </section>

        <section aria-labelledby="answers">
          <h2 id="answers">How answers are written</h2>
          <p>
            Each question has a short answer of about 150 words. It is a summary, in our own words,
            of two or three articles from named ministries and scholars, and each one is cited with
            a link so you can read the original. Where the Bible speaks plainly, the answer says so.
            Where Christians who trust the Bible differ, such as on the age of the earth, it names
            each view and who holds it.
          </p>
          <p>
            The first drafts were written with help from AI, working only from the cited sources.{" "}
            {CHECKED_LINE}
          </p>
          {demo ? (
            <p>
              Ministerial review is coming soon. Until a minister has reviewed an answer, it shows{" "}
              <strong>{NOT_REVIEWED}</strong> Once one has, it shows the reviewer&rsquo;s name,
              their church or ministry, and the date. Until then, please read the linked sources and
              test everything against Scripture.
            </p>
          ) : (
            <p>Please read the linked sources too, and test everything against Scripture.</p>
          )}
        </section>

        <section aria-labelledby="resources">
          <h2 id="resources">How resources are chosen</h2>
          <p>
            Below each answer are a few articles, videos, podcasts and books. Each names its author
            and ministry and links to the original. We never copy anyone&rsquo;s work: we write a
            one-line summary and send you to the source. Every ministry has to meet the standard in{" "}
            <Link href="/standard" className="text-primary underline underline-offset-4">
              what we believe and how we choose sources
            </Link>
            . For videos, we look for the speaker&rsquo;s or ministry&rsquo;s own channel first.
          </p>
          <p>
            Some questions include an <strong>Other perspectives</strong> section with a thoughtful
            skeptic, so you can hear the strongest form of the objection.
          </p>
        </section>

        <section aria-labelledby="bible">
          <h2 id="bible">The Bible text and notes</h2>
          <p>
            Verses are quoted in full from the{" "}
            <a href="https://berean.bible/" className="text-primary underline underline-offset-4">
              Berean Standard Bible
            </a>
            , which is in the public domain. Each verse links to a &ldquo;Read in context&rdquo;
            page with the surrounding passage. The study notes there summarize classic public-domain
            commentaries (Albert Barnes, Matthew Henry, and Jamieson, Fausset and Brown). You can
            also{" "}
            <Link href="/bible" className="text-primary underline underline-offset-4">
              read any chapter of the Bible
            </Link>
            .
          </p>
        </section>

        <section aria-labelledby="start">
          <h2 id="start">Where to start</h2>
          <p>
            Browse{" "}
            <Link href="/questions" className="text-primary underline underline-offset-4">
              all questions by topic
            </Link>
            , or search from the home page. These pages are a starting point: read the Scriptures
            for yourself, follow the original teachers, and talk it over with people at a local
            church.
          </p>
        </section>

        <section aria-labelledby="contribute">
          <h2 id="contribute">Help build it</h2>
          <p>
            {SITE.name} is open source. The code and every answer live in a public repository, so
            anyone can suggest a fix, a new question or a better source. The team reviews each
            change before it goes live.{" "}
            <a
              href={SITE.repo}
              rel="noopener"
              className="text-primary underline underline-offset-4"
            >
              Contribute on GitHub
            </a>
            .
          </p>
          <p>
            The code is shared under the MIT license and the written answers under Creative Commons
            Attribution-ShareAlike 4.0. See the{" "}
            <Link href="/terms" className="text-primary underline underline-offset-4">
              terms of use
            </Link>{" "}
            for details.
          </p>
        </section>

        <section aria-labelledby="support">
          <h2 id="support">Support the site</h2>
          <p>
            {SITE.name} is free and has no ads. If it has helped you, the best way to help cover
            hosting and upkeep is a gift through Ko-fi.
          </p>
          <a
            href={SITE.giving}
            rel="noopener"
            className="bg-primary text-primary-foreground mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
          >
            <Heart className="size-4" aria-hidden />
            Support on Ko-fi
          </a>
          <p className="text-muted-foreground mt-3 text-sm">{GIVING_NOTICE}</p>
        </section>

        <section aria-labelledby="contact">
          <h2 id="contact">Get in touch</h2>
          <p>
            Couldn&rsquo;t find your question?{" "}
            <Link
              href={contactHref("question")}
              className="text-primary underline underline-offset-4"
            >
              Suggest it
            </Link>
            . Found something to correct or improve?{" "}
            <Link
              href={contactHref("feedback")}
              className="text-primary underline underline-offset-4"
            >
              Send us feedback
            </Link>
            .
          </p>
          {demo && (
            <p>
              If you are a minister and would like to review or edit answers,{" "}
              <Link
                href={contactHref("review")}
                className="text-primary underline underline-offset-4"
              >
                we would love to hear from you
              </Link>
              .
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
