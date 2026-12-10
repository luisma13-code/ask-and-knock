import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = ReturnType<typeof drizzle<typeof schema>>;

/**
 * One shared connection pool per server process, created on first use.
 *
 * Creating it lazily means `next build` and unit tests work without a database.
 * In development Next.js reloads modules on every edit, so we keep the pool on
 * `globalThis` to avoid opening a new set of connections each time.
 */
const globalForDb = globalThis as unknown as { db?: Db };

export function getDb(): Db {
  if (globalForDb.db) return globalForDb.db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
  }
  // `prepare: false` is required by Supabase's transaction pooler in production.
  const sql = postgres(url, { prepare: false, max: 5 });
  globalForDb.db = drizzle(sql, { schema });
  return globalForDb.db;
}
