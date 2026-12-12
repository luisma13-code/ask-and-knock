import { LifeBuoy } from "lucide-react";

/** Shown on answers about suffering. A web page is no substitute for a person in a crisis. */
export function CrisisLine() {
  return (
    <aside
      aria-label="If you are in crisis"
      className="bg-card mt-6 flex gap-3 rounded-2xl border p-5 text-sm leading-relaxed"
    >
      <LifeBuoy className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
      <p>
        <strong>If you are thinking about ending your life or are in crisis,</strong> please reach
        out now. In the US, call or text{" "}
        <a href="tel:988" className="text-primary font-medium underline underline-offset-4">
          988
        </a>{" "}
        (the Suicide &amp; Crisis Lifeline), or call 911 in an emergency. Outside the US,{" "}
        <a
          href="https://findahelpline.com"
          rel="noopener"
          className="text-primary font-medium underline underline-offset-4"
        >
          find a helpline in your country
        </a>
        . You don&rsquo;t have to carry this alone.
      </p>
    </aside>
  );
}
