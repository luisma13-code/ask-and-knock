import type { Metadata } from "next";
import Link from "next/link";
import { contactHref } from "@/lib/contact";
import { NO_ENDORSEMENT } from "@/lib/legal";
import { SITE, STANDARD_VERSE } from "@/lib/site";
import { listPublishersByKind } from "@/server/services/publishers";

export const metadata: Metadata = {
  title: "What we believe",
  description: `The beliefs behind ${SITE.name}, and how we decide which ministries and sources to trust.`,
  alternates: { canonical: "/standard" },
};

const link = "text-primary underline underline-offset-4";

const BELIEFS = [
  {
    title: "There is one God in three persons",
    text: "The Father, the Son and the Holy Spirit are each fully God, and there is only one God.",
  },
  {
    title: "Jesus Christ is fully God and fully man",
    text: "He was born of a virgin, died for our sins, and rose bodily from the dead.",
  },
  {
    title: "We are saved by grace, through faith in Christ",
    text: "Forgiveness is a gift from God. We can't earn it.",
  },
  {
    title: "The Bible is God's word and the final authority",
    text: "Its 66 books are inspired by God. Every answer here, and every source, has to be tested against them.",
  },
];

/** What the site believes and which publishers it uses. The list comes from the database (or content/sources.yaml without one). */
export default async function StandardPage() {
  const { approved, reference, museum, otherView, ownTeaching } = await listPublishersByKind();

  return (
    <div className="mx-auto max-w-2xl px-4 pt-14 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">What we believe</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        And how that decides which sources we use. God&rsquo;s word is true, so Scripture has the
        last word here.
      </p>
      <figure className="border-highlight bg-card mt-8 rounded-2xl border-l-4 p-6 text-lg shadow-sm">
        <blockquote className="font-heading leading-relaxed italic">
          “{STANDARD_VERSE.text}”
        </blockquote>
        <figcaption className="mt-1.5 text-sm font-medium">
          <Link href={STANDARD_VERSE.href} className="underline-offset-4 hover:underline">
            {STANDARD_VERSE.reference}
          </Link>
        </figcaption>
      </figure>

      <div className="mt-10 space-y-10 leading-relaxed [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_p+p]:mt-3">
        <section aria-labelledby="beliefs">
          <h2 id="beliefs">Our standard</h2>
          <p>
            We hold to the historic Christian faith summed up in the Nicene Creed, with Scripture as
            the final authority.
          </p>
          <ol className="mt-4 list-decimal space-y-3 pl-5">
            {BELIEFS.map((b) => (
              <li key={b.title}>
                <strong>{b.title}.</strong> {b.text}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="differ">
          <h2 id="differ">Where Christians differ</h2>
          <p>
            Christians who share this standard still disagree about some things, such as the age of
            the earth. On those, we say what Scripture teaches and then name each side and who holds
            it.
          </p>
        </section>

        <section aria-labelledby="approved">
          <h2 id="approved">Ministries and publishers we use</h2>
          <p>
            These can support an answer. Each name links to the statement of belief we checked it
            against.
          </p>
          <ul aria-labelledby="approved" className="mt-4 list-disc space-y-1.5 pl-5">
            {approved.map((p) => (
              <li key={p.name}>
                <a href={p.statement ?? undefined} rel="noopener" className={link}>
                  {p.name}
                </a>
                {p.authors && ` (books by ${p.authors.join(", ")})`}
                {p.statement_from && `, using the statement of ${p.statement_from}`}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="reference">
          <h2 id="reference">Reference works</h2>
          <p>
            We use these for facts about history, manuscripts and the meaning of words. They never
            decide what we teach.
          </p>
          <ul aria-labelledby="reference" className="mt-4 list-disc space-y-1.5 pl-5">
            {reference.map((p) => (
              <li key={p.name}>{p.name}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="museums">
          <h2 id="museums">Museums and libraries</h2>
          <p>
            Some pages show a find from history, such as an inscription or a manuscript. We link to
            the museum or library that holds it only as the source for that historical piece, not
            for what it says about the Bible.
          </p>
          <ul aria-labelledby="museums" className="mt-4 list-disc space-y-1.5 pl-5">
            {museum.map((p) => (
              <li key={p.name}>{p.name}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="other">
          <h2 id="other">Other perspectives</h2>
          <p>
            Some questions also link to someone who disagrees, so you can hear the objection from
            the people who make it. These links are always labeled, and they never support our
            answer.
          </p>
          <ul aria-labelledby="other" className="mt-4 list-disc space-y-1.5 pl-5">
            {otherView.map((p) => (
              <li key={p.name}>{p.name}</li>
            ))}
          </ul>
        </section>

        {ownTeaching.length > 0 && (
          <section aria-labelledby="own">
            <h2 id="own">What other groups teach</h2>
            <p>
              When an answer describes another group&rsquo;s beliefs, we cite that group&rsquo;s own
              website so that we describe them fairly. A citation here isn&rsquo;t a recommendation.
            </p>
            <ul aria-labelledby="own" className="mt-4 list-disc space-y-1.5 pl-5">
              {ownTeaching.map((p) => (
                <li key={p.name}>{p.name}</li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="mistake">
          <h2 id="mistake">If we get something wrong</h2>
          <p>
            Using a source doesn&rsquo;t mean we agree with everything it says. {NO_ENDORSEMENT} If
            an answer or a source doesn&rsquo;t match Scripture,{" "}
            <Link href={contactHref("feedback")} className={link}>
              please tell us
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
