import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { EmailLink } from "@/components/email-link";
import { PageLoadingSpace } from "@/components/page-loading";
import { LIMITS, parseKind } from "@/lib/contact";
import { SITE } from "@/lib/site";
import { canSendMessages } from "@/server/services/contact";
import { sendContactMessage } from "./actions";

export const metadata: Metadata = {
  title: "Contact",
  description: `Suggest a question for ${SITE.name}, send feedback, or offer to review answers as a minister.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  const open = canSendMessages() || process.env.NODE_ENV === "development";
  return (
    <div className="mx-auto min-h-[100dvh] max-w-2xl px-4 pt-14 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">Contact us</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        Suggest a question, tell us what we could do better, or offer to help review answers. A
        person reads every message.
      </p>
      <p className="mt-3 leading-relaxed">
        Prefer email? Write to us at <EmailLink />.
      </p>
      {open ? (
        <Suspense fallback={<PageLoadingSpace />}>
          <PrefilledForm searchParams={searchParams} />
        </Suspense>
      ) : (
        <p className="bg-card mt-10 rounded-2xl border p-6">
          The contact form isn’t open yet. Please check back soon.
        </p>
      )}
    </div>
  );
}

/** Links can choose the kind of message, and the search page passes along what was searched for. */
async function PrefilledForm({ searchParams }: Pick<PageProps<"/contact">, "searchParams">) {
  const { kind, message } = await searchParams;
  const prefill = typeof message === "string" ? message.slice(0, LIMITS.message) : "";
  return (
    <ContactForm
      key={`${kind}-${prefill}`}
      action={sendContactMessage}
      defaultKind={parseKind(kind)}
      defaultMessage={prefill}
    />
  );
}
