import "server-only";
import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { databaseConfig } from "@/server/content/database-config";

/**
 * The private page works on the live site, and on a developer's own computer
 * with a database that also runs there. Previews share the live database, so there it's off: pressing Publish on a
 * preview would change the real answers.
 */
export function adminEnabled(env: Record<string, string | undefined> = process.env): boolean {
  const config = databaseConfig(env);
  if (!config) return false;
  if (env.VERCEL_ENV) return env.VERCEL_ENV === "production";
  // Publishing from here to the live database wouldn't refresh the live site's saved pages.
  return ["127.0.0.1", "localhost"].includes(new URL(config.url).hostname);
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
 * The owner's connection, or null for anyone else. Throws if the database can't
 * say, so an outage isn't mistaken for being signed out. Asks the database each time,
 * so call it in every page and action. The database checks again on every read
 * and write, so a mistake here still can't let anyone else in.
 */
export async function ownerClient(): Promise<UserClient | null> {
  if (!adminEnabled()) return null;
  const client = await userClient();
  const { data, error } = await client.auth.getUser();
  if (error && (isAuthRetryableFetchError(error) || (error.status ?? 0) >= 500)) throw error;
  if (!data.user) return null;
  return (await isOwner(client)) ? client : null;
}

/** Whether the signed-in account is the owner's. Throws if the database can't say. */
export async function isOwner(client: UserClient): Promise<boolean> {
  const { data, error } = await client.rpc("is_site_owner");
  if (error) throw new Error(`Couldn't check the account: ${error.message}`);
  return data === true;
}
