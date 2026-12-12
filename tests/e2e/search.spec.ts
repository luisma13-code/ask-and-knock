import { expect, test } from "@playwright/test";

test("searching from the home page shows results", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Ask your question" }).fill("Jesus");
  await page.getByRole("button", { name: "Ask", exact: true }).click();

  await expect(page).toHaveURL(/\/search\?q=Jesus/);
  await expect(page.getByRole("heading", { name: "Questions" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Is Jesus really God\?/ })).toBeVisible();
});

test("a misspelled search still finds the question", async ({ page }) => {
  await page.goto("/search?q=ressurection");
  await expect(
    page.getByRole("link", { name: /Is the resurrection historical\?/ }).first(),
  ).toBeVisible();
});

test("no results shows a friendly empty state with suggestions", async ({ page }) => {
  await page.goto("/search?q=zzqxwv");
  await expect(page.getByText("No results for “zzqxwv”")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "We don’t have an answer for that yet" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Does God exist?" })).toBeVisible();
});

test("the footer starts below the fold so results don't push it (no layout shift)", async ({
  page,
}) => {
  await page.goto("/search?q=hell");
  const footer = await page.locator("footer").boundingBox();
  const viewport = page.viewportSize()!;
  expect(footer!.y).toBeGreaterThanOrEqual(viewport.height);
});
