import type { Metadata } from "next";
import Link from "next/link";
import { EmailLink } from "@/components/email-link";
import { contactHref } from "@/lib/contact";
import { POLICIES_UPDATED } from "@/lib/legal";
import { formatReviewDate } from "@/lib/review";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${SITE.name} collects, why, and who handles it. In short: very little.`,
  alternates: { canonical: "/privacy" },
};

/**
 * Plain-language privacy policy. Static text only. Update it, and POLICIES_UPDATED,
 * whenever the site starts collecting something new (analytics, accounts, a mailing list).
 */
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-14 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">Privacy</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        {SITE.name} collects as little as it can. There are no accounts, no ads and no cookies. We
        count page visits without identifying you.
      </p>
      <p className="text-muted-foreground mt-2 text-sm">
        Last updated <time dateTime={POLICIES_UPDATED}>{formatReviewDate(POLICIES_UPDATED)}</time>.
      </p>

      <div className="mt-10 space-y-10 leading-relaxed [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:mt-2 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        <section aria-labelledby="who">
          <h2 id="who">Who runs this site</h2>
          <p>
            {SITE.name} is run by the {SITE.name} team in the United States. It is not a company,
            church or charity. To reach us about your privacy or anything else, use the{" "}
            <Link href="/contact" className="text-primary underline underline-offset-4">
              contact form
            </Link>{" "}
            or write to <EmailLink />.
          </p>
        </section>

        <section aria-labelledby="collect">
          <h2 id="collect">What we collect</h2>
          <ul>
            <li>
              <strong>Messages you send.</strong> The contact form asks for your message and,
              optionally, your name, email address and church or ministry. It is emailed to us
              through Resend, an email service. This site doesn&rsquo;t save it in a database. The
              email stays in our inbox until we delete it.
            </li>
            <li>
              <strong>Emails you send.</strong> If you write to <EmailLink />, Resend receives your
              message and this site forwards it to the same inbox without saving it. We see your
              email address and whatever you write. Resend keeps its copy for up to 30 days.
            </li>
            <li>
              <strong>Your IP address, briefly.</strong> When you send a message, the site keeps
              your IP address in memory for up to an hour to limit spam. It is not stored.
            </li>
            <li>
              <strong>Page visit counts.</strong> We use Vercel Web Analytics to see which pages and
              questions people read most, so we know what to improve. It uses no cookies and
              doesn&rsquo;t follow you across other websites. For each visit it records the page
              address, the site that sent you, your approximate location (such as country and city),
              and your browser, operating system and type of device. Visitors are counted with a
              code made from the request, which is thrown away after 24 hours. We only see totals,
              never individual people.
            </li>
            <li>
              <strong>Server logs.</strong> Our host, Vercel, records basic technical details of
              each visit, such as your IP address, browser and the page you asked for, to run and
              protect the service. Vercel keeps these for a short time under its own privacy policy.
            </li>
            <li>
              <strong>Your light or dark setting.</strong> If you switch themes, your choice is
              saved in your own browser (local storage). It never leaves your device.
            </li>
            <li>
              <strong>Searches.</strong> What you type in the search box is used to show results. It
              is part of the page address, so it can appear in Vercel&rsquo;s server logs and in our
              visit counts, which helps us see what people are looking for. It is never linked to
              you.
            </li>
          </ul>
        </section>

        <section aria-labelledby="use">
          <h2 id="use">How we use it</h2>
          <p>
            We use your message only to read and answer it, and to improve the site, for example by
            adding a question you suggested. We never sell or share it, add you to a mailing list,
            or publish it without asking you first.
          </p>
        </section>

        <section aria-labelledby="services">
          <h2 id="services">Services that handle your data</h2>
          <ul>
            <li>
              <a
                href="https://vercel.com/legal/privacy-policy"
                rel="noopener"
                className="text-primary underline underline-offset-4"
              >
                Vercel
              </a>{" "}
              hosts the site and counts page visits.
            </li>
            <li>
              <a
                href="https://resend.com/legal/privacy-policy"
                rel="noopener"
                className="text-primary underline underline-offset-4"
              >
                Resend
              </a>{" "}
              delivers contact form messages and emails sent to <EmailLink /> to our inbox.
            </li>
            <li>
              <a
                href="https://more.ko-fi.com/privacy"
                rel="noopener"
                className="text-primary underline underline-offset-4"
              >
                Ko-fi
              </a>{" "}
              handles gifts, if you choose to give. We see the name and message you give Ko-fi, but
              never your card details.
            </li>
          </ul>
          <p>
            Links to other websites, such as ministries, YouTube or YouVersion, take you to sites
            with their own privacy policies. This site doesn&rsquo;t embed their players or
            trackers.
          </p>
        </section>

        <section aria-labelledby="choices">
          <h2 id="choices">Your choices</h2>
          <p>
            You can use every page without giving us anything. If you sent a message and want it
            deleted, or want to know what we have,{" "}
            <Link
              href={contactHref("feedback")}
              className="text-primary underline underline-offset-4"
            >
              tell us
            </Link>{" "}
            or write to <EmailLink />, and we will take care of it.
          </p>
        </section>

        <section aria-labelledby="children">
          <h2 id="children">Children</h2>
          <p>
            This site is meant for a general audience and not directed at children under 13. We
            don&rsquo;t knowingly collect their personal information. If a child has sent us a
            message, a parent can ask us to delete it.
          </p>
        </section>

        <section aria-labelledby="changes">
          <h2 id="changes">Changes</h2>
          <p>
            If we start collecting something new, we will update this page and the date at the top
            first.
          </p>
        </section>
      </div>
    </div>
  );
}
