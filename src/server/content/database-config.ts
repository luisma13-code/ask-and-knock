/** The database's address and public key, or null when they aren't set. */
export function databaseConfig(env: Record<string, string | undefined> = process.env) {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = env;
  return url && key ? { url, key } : null;
}
