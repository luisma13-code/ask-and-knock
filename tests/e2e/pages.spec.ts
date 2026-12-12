import { expect, test } from "@playwright/test";

test("the questions page lists every topic and opens a question", async ({ page }) => {
  await page.goto("/questions");
  await expect(page.getByRole("heading", { level: 1, name: "All questions" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(9);

  await page.getByRole("link", { name: "Why did Jesus have to die?" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Why did Jesus have to die?" }),
  ).toBeVisible();
});

test("a question's breadcrumb goes back to its topic", async ({ page }) => {
  await page.goto("/questions/does-god-exist");
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: /existence/ })
    .click();
  await expect(page).toHaveURL(/\/questions#gods-existence$/);
});

test("the about page explains review and links from the footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "How answers are made" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "About Apologetics Hub" }),
  ).toBeVisible();
  await expect(page.getByText("Not yet reviewed by a minister.")).toBeVisible();
});

test("the site says ministerial review is still to come", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("main").getByText(/Ministerial review is coming soon/)).toBeVisible();
  await expect(
    page.getByRole("contentinfo").getByText(/Ministerial review is coming soon/),
  ).toBeVisible();

  await page.goto("/questions/does-god-exist");
  await expect(page.getByText("Not yet reviewed by a minister.").first()).toBeVisible();
});
