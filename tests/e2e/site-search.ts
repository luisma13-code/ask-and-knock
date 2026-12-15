import { expect, type Page } from "@playwright/test";

/**
 * The question search box on the current page (the home page's questions box,
 * /questions or /search), once the page's JavaScript is ready: typing shows
 * suggestions only after that.
 */
export async function questionSearch(page: Page) {
  const box = page.getByRole("combobox", { name: "Search our answered questions" });
  await expect(async () => {
    await box.fill("");
    await box.fill("resur");
    await expect(page.getByRole("option").first()).toBeVisible({ timeout: 500 });
  }).toPass();
  await box.fill("");
  return box;
}
