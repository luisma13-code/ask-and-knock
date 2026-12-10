import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Same env file Next.js reads in development.
config({ path: ".env.local", quiet: true });

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:55322/postgres",
  },
  // Only manage our own tables; Supabase owns the auth, storage and other schemas.
  schemaFilter: ["public"],
});
