import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { databaseConfig } from "@/server/content/database-config";

/**
 * Renews the owner's sign-in before a private page renders, because pages can't
 * set cookies themselves. It decides nothing: each page and action checks who
 * is signed in (src/server/admin/supabase.ts).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config = databaseConfig();
  if (!config) return response;

  const client = createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", path: "/" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  await client.auth.getUser();
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
