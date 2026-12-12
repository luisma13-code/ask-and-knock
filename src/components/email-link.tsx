import { SITE } from "@/lib/site";

/** The public contact address, as a link that opens the visitor's email app. */
export function EmailLink() {
  return (
    <a href={`mailto:${SITE.email}`} className="text-primary underline underline-offset-4">
      {SITE.email}
    </a>
  );
}
