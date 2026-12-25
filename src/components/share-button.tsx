"use client";

import { Check, Copy, Download, Share, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  /** What is being shared, for the picture's description. */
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
 * Opens a small window with the page's story picture and link. Instagram drops
 * a link sent along with a picture, so the link is copied for its link sticker.
 */
export function ShareButton({ title, url, imagePath, className }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const [picture, setPicture] = useState<Picture | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  // Free the picture's memory when it is replaced or the page closes.
  useEffect(() => () => void (picture && URL.revokeObjectURL(picture.preview)), [picture]);

  async function open() {
    dialog.current?.showModal();
    setCopied(false);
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

  async function sharePicture(file: File) {
    // Both start in the same tap; waiting for the first would block the second.
    const copying = copy(url);
    const sharing = navigator.share({ files: [file] });
    setCopied(await copying);
    // Closing the share menu without choosing an app also lands here. Nothing to report.
    await sharing.catch(() => {});
  }

  // Only read once a picture has loaded, so never on the server.
  const canShare = picture !== null && !!navigator.canShare?.({ files: [picture.file] });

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
              Share to your story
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

          <div className="bg-night text-night-foreground mx-auto mt-3 flex aspect-9/16 max-h-[45dvh] items-center justify-center overflow-hidden rounded-xl text-center text-sm">
            {picture ? (
              // eslint-disable-next-line @next/next/no-img-element -- already loaded, in memory
              <img src={picture.preview} alt={`Story picture: ${title}`} className="size-full" />
            ) : (
              <p className="p-4" role="status">
                {failed ? "The picture didn’t load. You can still copy the link." : "Loading…"}
              </p>
            )}
          </div>

          <div className="mt-4 grid gap-2">
            {picture && canShare && (
              <Button className="h-11" onClick={() => sharePicture(picture.file)}>
                <Share aria-hidden />
                Share picture and copy link
              </Button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="h-11"
                onClick={async () => setCopied(await copy(url))}
              >
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                {copied ? "Link copied" : "Copy link"}
              </Button>
              {picture && (
                <a
                  href={picture.preview}
                  download={picture.file.name}
                  className={cn(buttonVariants({ variant: "outline" }), "h-11")}
                >
                  <Download aria-hidden />
                  Save picture
                </a>
              )}
            </div>
          </div>
          <p className="sr-only" role="status">
            {copied && "Link copied"}
          </p>

          <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
            In Instagram, add the picture to your story, tap the sticker icon, choose{" "}
            <strong>Link</strong> and paste. There’s room for the sticker under the door.
          </p>
          {/* Selectable, for browsers that don't allow copying. */}
          <p className="mt-2 text-sm break-all">{url}</p>
        </div>
      </dialog>
    </>
  );
}
