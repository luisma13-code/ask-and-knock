import { expect, test } from "@playwright/test";

test("a passage shows a find with what it shows and what it doesn't", async ({ page }) => {
  await page.goto("/passages/luke-3-1-6");
  const evidence = page.getByRole("region", { name: "Evidence from history" });
  await expect(evidence.getByRole("heading", { name: "The Pilate Stone" })).toBeVisible();
  await expect(evidence.getByText("What it shows", { exact: true })).toBeVisible();
  await expect(evidence.getByText("What it doesn’t show", { exact: true })).toBeVisible();
  await expect(
    evidence.getByText(/We link to the museum or library only as the source/),
  ).toBeVisible();
  await expect(evidence.getByRole("link", { name: /Israel Museum/ })).toHaveAttribute(
    "href",
    "https://www.imj.org.il/en/collections/395572-0",
  );
});

test("answers show evidence only when they have some", async ({ page }) => {
  await page.goto("/questions/did-jesus-really-exist");
  await expect(page.getByRole("heading", { name: "Tacitus on the death of Christ" })).toBeVisible();
  await page.goto("/questions/who-created-god");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Evidence from history" })).toHaveCount(0);
});
