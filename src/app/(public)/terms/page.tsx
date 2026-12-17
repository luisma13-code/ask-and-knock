import type { Metadata } from "next";
import Link from "next/link";
import { EmailLink } from "@/components/email-link";
import { contactHref } from "@/lib/contact";
import { GIVING_NOTICE, NO_ENDORSEMENT, POLICIES_UPDATED } from "@/lib/legal";
import { formatReviewDate } from "@/lib/review";
import { showSamplePages } from "@/lib/samples";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: `The ground rules for using ${SITE.name}: what the answers are and aren't, links, licenses and gifts.`,
  alternates: { canonical: "/terms" },
};

const link = "text-primary underline underline-offset-4";

/** Plain-language terms and disclaimer. Static text only. Update POLICIES_UPDATED with any change. */
export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-14 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">Terms of use</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        By using {SITE.name}, you agree to these terms. They are short, and we tried to write them
        plainly.
      </p>
      <p className="text-muted-foreground mt-2 text-sm">
        Last updated <time dateTime={POLICIES_UPDATED}>{formatReviewDate(POLICIES_UPDATED)}</time>.
      </p>

      <div className="mt-10 space-y-10 leading-relaxed [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_p+p]:mt-3">
        <section aria-labelledby="advice">
          <h2 id="advice">Not professional advice</h2>
          <p>
            The answers here are general information about what the Bible teaches and the evidence
            for it. They are not pastoral counseling, and they are not legal, medical, financial or
            mental-health advice. For decisions about your life, health or faith, talk with a
            pastor, a qualified professional or people you trust.
          </p>
          <p>
            If you are thinking about ending your life or are in danger, in the US call or text{" "}
            <a href="tel:988" className={link}>
              988
            </a>{" "}
            or call 911. Outside the US,{" "}
            <a href="https://findahelpline.com" rel="noopener" className={link}>
              find a helpline in your country
            </a>
            .
          </p>
        </section>

        <section aria-labelledby="accuracy">
          <h2 id="accuracy">How accurate the answers are</h2>
          <p>
            Answers are short summaries of the sources they cite. Their first drafts were written
            with help from AI.{" "}
            {showSamplePages()
              ? "They have not yet been reviewed by a minister unless the page says so."
              : "Each one is checked against Scripture and the sources listed with it."}{" "}
            We work to describe each source fairly, but we can make mistakes. Please read the
            original sources, test everything against Scripture, and{" "}
            <Link href={contactHref("feedback")} className={link}>
              tell us
            </Link>{" "}
            if something is wrong so we can fix it.
          </p>
          <p>
            The site is provided as is, without warranties of any kind. To the extent the law
            allows, we are not liable for any loss that comes from using it or relying on it.
          </p>
        </section>

        <section aria-labelledby="links">
          <h2 id="links">Links to other sites</h2>
          <p>
            We link to articles, videos, podcasts and books made by others, and to YouVersion for
            other Bible translations. Those belong to their creators and have their own terms.{" "}
            {NO_ENDORSEMENT} Names of ministries and products are used only to say who made what.
          </p>
        </section>

        <section aria-labelledby="licenses">
          <h2 id="licenses">Reusing what is here</h2>
          <p>
            The written answers, summaries and study notes are shared under{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              rel="noopener"
              className={link}
            >
              Creative Commons Attribution-ShareAlike 4.0
            </a>
            . You may share and adapt them if you credit &ldquo;{SITE.name} (
            {SITE.url.replace("https://", "")})&rdquo;, link to the license, say what you changed,
            and share your version under the same license. The site&rsquo;s code is shared under the{" "}
            <a href={`${SITE.repo}/blob/main/LICENSE`} rel="noopener" className={link}>
              MIT license
            </a>
            .
          </p>
          <p>
            Bible quotations are from the Berean Standard Bible, which is in the public domain.
            Linked works, their titles and any short quotations from them belong to their authors
            and publishers and are not covered by our licenses.
          </p>
          <p>
            If you believe something here uses your work in a way it shouldn&rsquo;t,{" "}
            <Link href={contactHref("feedback")} className={link}>
              contact us
            </Link>{" "}
            or write to <EmailLink />, and we will look at it quickly.
          </p>
        </section>

        <section aria-labelledby="messages">
          <h2 id="messages">Messages and contributions</h2>
          <p>
            Please be respectful in what you send us. We may use a question you suggest on the site
            without naming you. Contributions on GitHub are covered by the licenses above, as
            explained in the project&rsquo;s contributing guide. Our{" "}
            <Link href="/privacy" className={link}>
              privacy page
            </Link>{" "}
            explains how messages are handled.
          </p>
        </section>

        <section aria-labelledby="gifts">
          <h2 id="gifts">Gifts</h2>
          <p>
            If you would like to help cover hosting, you can{" "}
            <a href={SITE.giving} rel="noopener" className={link}>
              support {SITE.name} on Ko-fi
            </a>
            . Ko-fi handles the payment under its own terms and privacy policy. {GIVING_NOTICE}
          </p>
        </section>

        <section aria-labelledby="changes">
          <h2 id="changes">Changes</h2>
          <p>
            We may update these terms. When we do, we will change the date at the top. Using the
            site after that means you accept the new version.
          </p>
        </section>
      </div>
    </div>
  );
}
