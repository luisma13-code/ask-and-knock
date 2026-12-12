import { getTranslations } from "@/server/services/translations";

/** Other translations of one passage. Runs on the server so the YouVersion key stays private. */
export async function GET(_request: Request, ctx: RouteContext<"/api/translations/[slug]">) {
  const { slug } = await ctx.params;
  const noStore = { "Cache-Control": "no-store" };
  try {
    const result = await getTranslations(slug);
    if (!result) return Response.json({ error: "not found" }, { status: 404, headers: noStore });
    return Response.json(
      { translations: result.translations },
      {
        headers:
          result.maxAge > 0 ? { "Cache-Control": `public, max-age=${result.maxAge}` } : noStore,
      },
    );
  } catch (error) {
    // The reason goes to the server log; the visitor sees links to YouVersion.
    console.error("Compare translations:", error instanceof Error ? error.message : error);
    return Response.json({ error: "unavailable" }, { status: 502, headers: noStore });
  }
}
