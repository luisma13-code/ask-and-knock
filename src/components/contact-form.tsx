"use client";

import { CircleCheck } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import {
  CONTACT_KINDS,
  type ContactField,
  type ContactKind,
  type ContactState,
  KIND_IDS,
  LIMITS,
} from "@/lib/contact";

const inputClass =
  "bg-card mt-1.5 block w-full rounded-xl border border-input px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

export function ContactForm({
  action,
  defaultKind,
  defaultMessage,
  kinds = KIND_IDS,
}: {
  action: (state: ContactState, form: FormData) => Promise<ContactState>;
  defaultKind: ContactKind;
  defaultMessage: string;
  /** The choices to show. "review" is left out unless the minister demo is on. */
  kinds?: readonly ContactKind[];
}) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" });
  const [kind, setKind] = useState(defaultKind);
  const startedAt = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Move focus to the outcome, so keyboard and screen reader users don't miss it.
  useEffect(() => {
    if (state.status === "sent" || state.status === "preview") done.current?.focus();
    if (state.status === "error") {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  if (state.status === "sent" || state.status === "preview") {
    return (
      <div
        ref={done}
        tabIndex={-1}
        role="status"
        className="bg-card mt-10 rounded-2xl border p-8 text-center shadow-sm outline-none"
      >
        <CircleCheck className="text-primary mx-auto size-10" aria-hidden />
        <h2 className="mt-3 text-2xl font-semibold">
          {state.status === "sent" ? "Thank you" : "Preview only: nothing was sent"}
        </h2>
        <p className="text-muted-foreground mt-2">
          {state.status === "sent"
            ? "Your message is on its way to us. If you left an email address, we may reply there."
            : "The form works. Add the email settings in docs/DEVELOPMENT.md to .env.local to deliver messages."}
        </p>
      </div>
    );
  }

  const errors = state.status === "error" ? state.fields : undefined;
  const needsReply = kind === "review";
  const fieldProps = (name: ContactField) => ({
    id: `contact-${name}`,
    name,
    "aria-invalid": errors?.[name] ? true : undefined,
    "aria-describedby": errors?.[name] ? `contact-${name}-error` : undefined,
    className: inputClass,
  });

  return (
    <form
      ref={form}
      action={formAction} // still works before JavaScript loads
      onSubmit={(e) => {
        // React empties a form after its action runs. Sending it ourselves keeps
        // what the visitor typed if something needs fixing.
        e.preventDefault();
        if (pending) return;
        const data = new FormData(e.currentTarget);
        data.set("elapsed", String(Date.now() - startedAt.current));
        startTransition(() => formAction(data));
      }}
      className="mt-10 space-y-6"
    >
      <fieldset>
        <legend className="font-medium">What is this about?</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          {kinds.map((id) => (
            <label
              key={id}
              className="bg-card has-checked:border-primary has-checked:bg-highlight-soft has-focus-visible:ring-ring/50 cursor-pointer rounded-xl border p-4 transition-colors has-focus-visible:ring-3"
            >
              <span className="flex items-center gap-2 font-medium">
                <input
                  type="radio"
                  name="kind"
                  value={id}
                  checked={kind === id}
                  onChange={() => setKind(id)}
                  aria-describedby={`kind-${id}-hint`}
                  className="accent-primary size-4 shrink-0"
                />
                {CONTACT_KINDS[id].label}
              </span>
              <span
                id={`kind-${id}-hint`}
                className="text-muted-foreground mt-1 block text-sm leading-snug"
              >
                {CONTACT_KINDS[id].hint}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="contact-message" className="font-medium">
          {CONTACT_KINDS[kind].messageLabel}
        </label>
        <textarea
          {...fieldProps("message")}
          rows={6}
          required
          minLength={5}
          maxLength={LIMITS.message}
          defaultValue={defaultMessage}
        />
        <FieldError name="message" errors={errors} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="font-medium">
            Name <Optional when={!needsReply} />
          </label>
          <input
            {...fieldProps("name")}
            autoComplete="name"
            required={needsReply}
            maxLength={LIMITS.name}
          />
          <FieldError name="name" errors={errors} />
        </div>
        <div>
          <label htmlFor="contact-email" className="font-medium">
            Email <Optional when={!needsReply} />
          </label>
          <input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            required={needsReply}
            maxLength={LIMITS.email}
          />
          <FieldError name="email" errors={errors} />
        </div>
      </div>

      {kind !== "question" && (
        <div>
          <label htmlFor="contact-church" className="font-medium">
            Church or ministry <Optional when />
          </label>
          <input {...fieldProps("church")} autoComplete="organization" maxLength={LIMITS.church} />
          <FieldError name="church" errors={errors} />
        </div>
      )}

      {/* A trap for bots: people never see or reach this field. */}
      <div hidden>
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed">
        <strong className="text-foreground">Your privacy:</strong> we use what you send only to read
        and answer your message. It reaches our inbox through Resend, an email service, and is not
        saved on this site, published or added to a mailing list. To limit spam, we briefly check
        your IP address. Please leave out anything sensitive.
      </p>

      <div>
        <p role="alert" className="text-destructive mb-3 text-sm font-medium empty:hidden">
          {state.status === "error" && !pending ? state.message : null}
        </p>
        <button
          type="submit"
          aria-disabled={pending}
          className="bg-primary text-primary-foreground h-11 rounded-full px-6 text-sm font-medium transition-opacity hover:opacity-90 aria-disabled:opacity-60"
        >
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}

function Optional({ when }: { when: boolean }) {
  return when ? (
    <span className="text-muted-foreground text-sm font-normal">(optional)</span>
  ) : null;
}

function FieldError({
  name,
  errors,
}: {
  name: ContactField;
  errors?: Partial<Record<ContactField, string>>;
}) {
  if (!errors?.[name]) return null;
  return (
    <p id={`contact-${name}-error`} className="text-destructive mt-1.5 text-sm">
      {errors[name]}
    </p>
  );
}
