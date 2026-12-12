import { SHARE_IMAGE, shareImage } from "@/lib/share-image";
import { SITE } from "@/lib/site";

/** The share preview for every page that doesn't have its own. */
export const alt = `${SITE.name}: hard questions about Christianity`;
export const size = SHARE_IMAGE.size;
export const contentType = SHARE_IMAGE.contentType;

export default function Image() {
  return shareImage({
    kicker: "Hard questions about Christianity",
    heading: "Bring your hard questions. The door is open.",
  });
}
