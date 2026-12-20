"use client";

import { type ReactNode, startTransition, useActionState } from "react";
import type { FormState } from "./actions";

const look = {
  primary: "bg-primary text-primary-foreground hover:opacity-90",
  quiet: "bg-card hover:bg-secondary border",
};

/** A form whose outcome, such as a failed check, is shown under its button. */
export function ActionForm({
  action,
  submit,
  variant = "primary",
  disabled = false,
  className,
  children,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  variant?: keyof typeof look;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        // React empties a form after its action runs. Sending it ourselves keeps the text.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        if (!pending) startTransition(() => formAction(data));
      }}
      className={className}
    >
      {children}
      <button
        type="submit"
        disabled={disabled || pending}
        className={`${look[variant]} focus-visible:ring-ring/50 mt-4 inline-flex rounded-full px-5 py-2.5 text-sm font-medium transition outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {pending ? "Working…" : submit}
      </button>
      <div role="status">
        {state && (
          <div className="bg-highlight-soft mt-4 rounded-xl p-4 text-sm">
            <p className="font-medium">{state.message}</p>
            {state.problems && <ProblemList problems={state.problems} />}
          </div>
        )}
      </div>
    </form>
  );
}

export function ProblemList({ problems }: { problems: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm break-words">
      {problems.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  );
}

export const fieldClass =
  "bg-card mt-1.5 block w-full rounded-xl border border-input px-4 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
