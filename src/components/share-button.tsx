"use client";

import { Check, Copy, ImageIcon, Share, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { DoorOpening } from "@/components/page-loading";
import { Button } from "@/components/ui/button";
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

/**
 * Opens a small window for sharing the page anywhere: the device's own share menu,
 * or copying the link in browsers without one, and a tall story picture.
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
    const sharing = navigator.share({ files: [file] }).catch(() => {});
    setCopied(await copying);
    await sharing;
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

          {hasShareMenu ? (
            <Button className="mt-4 h-11 w-full" onClick={shareLink}>
              <Share aria-hidden />
              Choose an app
            </Button>
          ) : (
            <>
              <Button className="mt-4 h-11 w-full" onClick={async () => setCopied(await copy(url))}>
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                {copied ? "Link copied" : "Copy link"}
              </Button>
              {/* Selectable, for browsers that don't allow copying. */}
              <p className="text-muted-foreground mt-3 text-sm break-all">{url}</p>
            </>
          )}
          <p className="sr-only" role="status">
            {copied && "Link copied"}
          </p>

          <div className="mt-4 flex gap-4 border-t pt-4">
            <div className="bg-night text-night-foreground flex aspect-9/16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg text-center text-xs">
              {picture ? (
                // The browser's own picture view, where people can zoom in and save it.
                <a
                  href={imagePath}
                  target="_blank"
                  className="focus-visible:outline-ring size-full rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- already loaded, in memory */}
                  <img
                    src={picture.preview}
                    alt={`View the story picture full size: ${title}`}
                    className="size-full"
                  />
                </a>
              ) : (
                <div role="status">
                  {failed ? (
                    <p className="p-2">The picture didn’t load.</p>
                  ) : (
                    <>
                      <div className="scale-75">
                        <DoorOpening />
                      </div>
                      <span className="sr-only">Loading…</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="font-semibold">Post it as a story</h3>
              <p className="text-muted-foreground mt-1 text-sm">
                A tall picture, with room under the door for a link. Click or tap it to see it full
                size.
              </p>
              {picture && canSharePicture && (
                <Button
                  variant="outline"
                  // The label wraps on the narrowest phones instead of widening the window.
                  className="mt-auto h-auto min-h-10 shrink whitespace-normal"
                  onClick={() => sharePicture(picture.file)}
                >
                  {copied ? <Check aria-hidden /> : <ImageIcon aria-hidden />}
                  {copied ? "Link copied" : "Share and copy link"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
