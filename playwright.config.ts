import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests run against `npm run dev`. Content comes from the files in
 * /content, so no database is needed.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npm run dev",
    // Show the Christmas panel whatever the date, so its tests pass all year, and read
    // the files in /content even if .env.local has database settings.
    env: { SEASON: "christmas", SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "" },
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
