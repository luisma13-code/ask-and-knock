import { expect, type Page, test } from "@playwright/test";

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const toggle = (page: Page) =>
  page.getByRole("button", { name: "Switch between light and dark mode" });

test("follows the system setting until the visitor switches, then remembers", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const light = await background(page);

  await page.emulateMedia({ colorScheme: "dark" });
  const dark = await background(page);
  expect(dark).not.toBe(light);

  // Choose light while the system is dark. The choice survives a reload and a new page.
  await toggle(page).click();
  expect(await background(page)).toBe(light);
  await page.reload();
  expect(await background(page)).toBe(light);
  await page.goto("/about");
  expect(await background(page)).toBe(light);

  // Switching back follows the system again.
  await toggle(page).click();
  expect(await background(page)).toBe(dark);
  await page.emulateMedia({ colorScheme: "light" });
  expect(await background(page)).toBe(light);
});

test("the home page follows ask, seek, knock", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Ask & Knock/);
  await expect(
    page.getByRole("heading", { name: "Start with a question people often ask" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Go to the sources" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Evidence from history" })).toBeVisible();
  // Ask ends at the season panel: no full topic list on the home page.
  await expect(
    page.getByRole("main").getByRole("link", { name: /See all \d+ questions/ }),
  ).toHaveAttribute("href", "/questions");
  await expect(page.getByRole("heading", { name: "Take the next step" })).toBeVisible();

  await page.getByRole("main").getByRole("link", { name: "Matthew 7:7", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Matthew 7:7–11" })).toBeVisible();
});

test("the knock section links to a church directory without endorsing it", async ({ page }) => {
  await page.goto("/");
  const card = page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Talk with someone" }),
  });
  const link = card.getByRole("link", { name: /Find a church on Church Finder/ });
  await expect(link).toHaveAttribute("href", "https://www.churchfinder.com/");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(card).toContainText("doesn’t endorse the churches it lists");
  await expect(card).toContainText("statement of faith");
});
