import { readdirSync, readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { showSamplePages } from "@/lib/samples";

afterEach(() => vi.unstubAllEnvs());

it("hides the sample pages on a deployed site unless the setting is exactly true", () => {
  vi.stubEnv("NODE_ENV", "production");
  for (const value of ["", "false", "0", "yes"]) {
    vi.stubEnv("SHOW_SAMPLE_PAGES", value);
    expect(showSamplePages()).toBe(false);
  }
  vi.stubEnv("SHOW_SAMPLE_PAGES", "true");
  expect(showSamplePages()).toBe(true);
});

it("guards every page under /samples", () => {
  const dir = "src/app/(public)/samples";
  const pages = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) =>
    f.endsWith("page.tsx"),
  );
  expect(pages).toHaveLength(2);
  for (const page of pages) {
    expect(readFileSync(`${dir}/${page}`, "utf8")).toContain("requireSamplePages();");
  }
});
