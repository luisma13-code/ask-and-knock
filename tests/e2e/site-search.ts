import { expect, type Page } from "@playwright/test";

/**
 * The header search box, ready to type in. On wide screens it is always shown;
 * on phones the search icon opens it. Before the page's JavaScript is ready the
 * icon is a plain link to /search, so retry until tapping it opens the box.
 */
export async function headerSearch(page: Page) {
  const box = page.locator("#nav-search").getByRole("combobox", {
    name: "Search our answered questions",
  });
  const toggle = page.getByRole("banner").getByRole("link", {
    name: "Search our answered questions",
  });
  const start = page.url();
  await expect(async () => {
    if (page.url() !== start) await page.goto(start);
    if (!(await box.isVisible())) await toggle.click();
    await expect(box).toBeVisible({ timeout: 500 });
    await box.fill("x"); // typing proves the box is hydrated, not just painted
    await box.fill("");
  }).toPass();
  return box;
}
