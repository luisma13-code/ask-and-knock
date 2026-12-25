"use client";

import { Check, Copy, Download, ImageIcon, Share, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  /** The question or heading being shared. It goes into the message and names the picture. */
  title: string;
  /** The full address people should open. */
  url: string;
  /** The page's story picture, e.g. /questions/does-god-exist/story.png. */
  imagePath: string;
  className?: string;
};

type Picture = { file: File; preview: string };

/** Copies text, or returns false where the browser doesn't allow it. */
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Plain links that open an app with the message filled in. Nothing loads from these sites. */
function appLinks(title: string, url: string) {
  const [t, u, both] = [title, url, `${title}\n${url}`].map(encodeURIComponent);
  return [
    { name: "Email", href: `mailto:?subject=${t}&body=${both}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${both}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "X", href: `https://x.com/intent/post?text=${t}&url=${u}` },
  ];
}

/**
 * Opens a small window for sharing the page anywhere: the device's own share menu
 * where there is one, copying the link, a few common apps, or a tall story picture.
 */
export function ShareButton({ title, url, imagePath, className }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [picture, setPicture] = useState<Picture | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hasShareMenu, setHasShareMenu] = useState(false);

  // Free the picture's memory when it is replaced or the page closes.
  useEffect(() => () => void (picture && URL.revokeObjectURL(picture.preview)), [picture]);

  async function open() {
    dialog.current?.showModal();
    setCopied(false);
    // Asked here because the server can't know. Firefox on computers, for one, has no menu.
    setHasShareMenu(typeof navigator.share === "function");
    if (picture) return;
    // Loaded now, not on "Share picture": phones only open their share menu
    // straight after a tap, with no wait in between.
    setFailed(false);
    try {
      const res = await fetch(imagePath);
      if (!res.ok) throw new Error(`The picture answered ${res.status}.`);
      const blob = await res.blob();
      const name = `${imagePath.split("/").at(-2)}-story.png`;
      setPicture({
        file: new File([blob], name, { type: "image/png" }),
        preview: URL.createObjectURL(blob),
      });
    } catch {
      setFailed(true);
    }
  }

  // Closing the share menu without choosing an app counts as an error. Nothing to report.
  const shareLink = () => navigator.share({ title, url }).catch(() => {});

  async function sharePicture(file: File) {
    // Some apps drop a link sent with a picture, so it is copied, ready to paste.
    // Both start in the same tap; waiting for the first would block the second.
    const copying = copy(url);
    const sharing = navigator.share({ files: [file] });
    setCopied(await copying);
    await sharing.catch(() => {});
  }

  // Only read once a picture has loaded, so never on the server.
  const canSharePicture = picture !== null && !!navigator.canShare?.({ files: [picture.file] });

  return (
    <>
      <Button
        variant="outline"
        size="lg"
        aria-haspopup="dialog"
        className={cn("rounded-full px-4", className)}
        onClick={open}
      >
        <Share aria-hidden />
        Share
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={headingId}
        // A click on the dialog itself, not its content, is a click on the backdrop.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="bg-card text-card-foreground m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border shadow-xl backdrop:bg-black/60"
      >
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id={headingId} className="text-xl font-semibold">
              Share
            </h2>
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </Button>
          </div>

          <p className="text-muted-foreground mt-1 text-sm">{title}</p>

          <div className="mt-4 grid gap-2">
            {hasShareMenu && (
              <Button className="h-11" onClick={shareLink}>
                <Share aria-hidden />
                Choose an app
              </Button>
            )}
            <Button
              variant="outline"
              className="h-11"
              onClick={async () => setCopied(await copy(url))}
            >
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              {copied ? "Link copied" : "Copy link"}
            </Button>
          </div>
          <p className="sr-only" role="status">
            {copied && "Link copied"}
          </p>

          <ul className="mt-2 grid grid-cols-2 gap-2">
            {appLinks(title, url).map((app) => (
              <li key={app.name}>
                <a
                  href={app.href}
                  // The email link opens an app, not a page, so it needs no new tab.
                  target={app.href.startsWith("https:") ? "_blank" : undefined}
                  rel="noopener"
                  className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full")}
                >
                  {app.name}
                </a>
              </li>
            ))}
          </ul>

          {/* Selectable, for browsers that don't allow copying. */}
          <p className="text-muted-foreground mt-3 text-sm break-all">{url}</p>

          <div className="mt-4 flex gap-4 border-t pt-4">
            <div className="bg-night text-night-foreground flex aspect-9/16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg text-center text-xs">
              {picture ? (
                // eslint-disable-next-line @next/next/no-img-element -- already loaded, in memory
                <img src={picture.preview} alt={`Story picture: ${title}`} className="size-full" />
              ) : (
                <p className="p-2" role="status">
                  {failed ? "The picture didn’t load." : "Loading…"}
                </p>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="font-semibold">Post it as a story</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                A tall picture, with room under the door for a link.
              </p>
              {picture && (
                <div className="mt-auto grid gap-2 pt-3">
                  {canSharePicture && (
                    <Button
                      variant="outline"
                      className="h-10"
                      onClick={() => sharePicture(picture.file)}
                    >
                      <ImageIcon aria-hidden />
                      Share and copy link
                    </Button>
                  )}
                  <a
                    href={picture.preview}
                    download={picture.file.name}
                    className={cn(buttonVariants({ variant: "outline" }), "h-10")}
                  >
                    <Download aria-hidden />
                    Save picture
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
