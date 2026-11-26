import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b">
      <a
        href="#main"
        className="focus:bg-background sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:p-2"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4"
      >
        <Link href="/" className="font-semibold">
          Apologetics Hub
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="text-muted-foreground border-t text-sm">
      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        We summarize and link to the original ministries. We never copy their content.
      </div>
    </footer>
  );
}
