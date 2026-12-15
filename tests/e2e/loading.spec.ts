import { expect, type Page, test } from "@playwright/test";
import { headerSearch } from "./site-search";

const door = (page: Page) => page.getByRole("status").filter({ hasText: "Loading…" });

/**
 * Opens the home page with "suffering" typed in the search box. Suggestions mean
 * the page's JavaScript is ready; before that, the browser handles clicks itself
 * and there is no door to show.
 */
async function openHome(page: Page) {
  await page.goto("/");
  const search = await headerSearch(page);
  await expect(async () => {
    await search.fill("");
    await search.fill("suffering");
    await expect(page.getByRole("option").first()).toBeVisible({ timeout: 500 });
  }).toPass();
}

/** Holds back every request for a path until the returned function is called. */
async function holdBack(page: Page, path: string) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(
    (url) => url.pathname === path,
    async (route) => {
      await released;
      await route.continue().catch(() => {}); // the browser may have given up on a prefetch
    },
  );
  return release;
}

test("the door opens while a slow page loads, then goes away", async ({ page }) => {
  const release = await holdBack(page, "/about");
  await openHome(page);
  await page.getByRole("link", { name: "How answers are made" }).click();
  await expect(door(page)).toBeVisible();
  // Only the door shows. "Loading…" is there for screen readers, in a 1px box.
  expect((await page.getByText("Loading…").boundingBox())!.width).toBeLessThanOrEqual(1);
  const leaf = page.locator(".door-opening-leaf");
  await expect(leaf).toBeVisible();
  expect(await leaf.evaluate((el) => getComputedStyle(el).animationName)).toBe("door-swing");
  release();
  await expect(page).toHaveURL(/\/about$/);
  await expect(door(page)).toBeHidden();
});

test("the door covers a slow search too", async ({ page }) => {
  const release = await holdBack(page, "/search");
  await openHome(page);
  // On wide screens the header's Search button is for screen readers only; Enter submits.
  await page.locator("#nav-q").press("Enter");
  await expect(door(page)).toBeVisible();
  release();
  await expect(page).toHaveURL(/\/search\?q=suffering/);
  await expect(door(page)).toBeHidden();
});

test("the door stands still for people who ask for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await holdBack(page, "/about");
  await openHome(page);
  await page.getByRole("link", { name: "How answers are made" }).click();
  await expect(page.locator(".door-opening-leaf")).toBeVisible();
  const animation = await page
    .locator(".door-opening-leaf")
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(animation).toBe("none");
});
