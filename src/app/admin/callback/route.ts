import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { adminEnabled, isOwner, userClient } from "@/server/admin/supabase";

/**
 * Where Google sends people back to. Supabase has already refused accounts that
 * weren't added by hand, if new sign-ups are off. This also turns away any
 * account that isn't the owner's.
 */
export async function GET(request: NextRequest) {
  if (!adminEnabled()) return new Response("Not found", { status: 404 });
  const params = request.nextUrl.searchParams;
  if (params.get("error_code") === "signup_disabled") redirect("/admin?problem=account");
  const code = params.get("code");
  if (!code) redirect("/admin?problem=failed");

  const client = await userClient();
  // Works only in the browser that started the sign-in, which holds the other half of the code.
  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) redirect("/admin?problem=failed");

  const allowed = await isOwner(client).catch(() => null);
  if (allowed === null) redirect("/admin?problem=failed");
  if (!allowed) {
    await client.auth.signOut({ scope: "local" });
    redirect("/admin?problem=account");
  }
  redirect("/admin");
}
