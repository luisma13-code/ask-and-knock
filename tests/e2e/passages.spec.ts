import { expect, test } from "@playwright/test";

test("a question shows full verses that open a Read in context page", async ({ page }) => {
  await page.goto("/questions/is-jesus-really-god");
  await expect(page.getByRole("heading", { name: "What the Bible says" })).toBeVisible();
  await expect(page.getByText("before Abraham was born, I am!")).toBeVisible();

  await page.locator('a[href="/passages/john-8-48-59"]').click();
  await expect(page.getByRole("heading", { level: 1, name: "John 8:48–59" })).toBeVisible();
  await expect(page.locator("#v58")).toContainText("before Abraham was born, I am!");
  await expect(page.getByRole("heading", { name: "Study notes" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Barnes' Notes on John 8/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Is Jesus really God?" })).toBeVisible();
});

test("the chapter reader links to curated passages", async ({ page }) => {
  await page.goto("/bible/john/8");
  await page.getByRole("link", { name: "John 8:48–59 with study notes" }).click();
  await expect(page).toHaveURL(/\/passages\/john-8-48-59$/);
});
