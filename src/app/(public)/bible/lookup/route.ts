import { type NextRequest, NextResponse } from "next/server";
import { parseReference, referenceHref } from "@/lib/bible-reference";

/** No-JavaScript fallback for the lookup box: /bible/lookup?ref=John+3:16 */
export function GET(request: NextRequest) {
  const ref = parseReference(request.nextUrl.searchParams.get("ref") ?? "");
  return NextResponse.redirect(new URL(ref ? referenceHref(ref) : "/bible", request.url), 303);
}
