import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { databaseConfig } from "@/server/content/database-config";

/**
 * The private page works on the live site and on a developer's own computer.
 * Previews share the live database, so there it's off: pressing Publish on a
 * preview would change the real answers.
 */
export function adminEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return databaseConfig(env) !== null && (!env.VERCEL_ENV || env.VERCEL_ENV === "production");
}

/** A database connection that acts as whoever is signed in, with the public key. */
export async function userClient() {
  const config = databaseConfig();
  if (!config || !adminEnabled()) throw new Error("The private page is off here.");
  await connection(); // the sign-in library reads the clock, so never prerender this
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) jar.set(name, value, options);
        } catch {
          // Pages can't set cookies while rendering. src/proxy.ts has already renewed them.
        }
      },
    },
  });
}

export type UserClient = Awaited<ReturnType<typeof userClient>>;

/**
 * The owner's connection, or null for anyone else. Asks the database each time,
 * so call it in every page and action. The database checks again on every read
 * and write, so a mistake here still can't let anyone else in.
 */
export async function ownerClient(): Promise<UserClient | null> {
  if (!adminEnabled()) return null;
  const client = await userClient();
  const { data } = await client.auth.getUser();
  if (!data.user) return null;
  const { data: isOwner } = await client.rpc("is_site_owner");
  return isOwner === true ? client : null;
}
