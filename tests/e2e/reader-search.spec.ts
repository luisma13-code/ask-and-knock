import { expect, test } from "@playwright/test";
import { questionSearch } from "./site-search";

test("looking up a verse range highlights every verse in it", async ({ page }) => {
  await page.goto("/bible");
  await page.getByLabel("Bible reference").fill("John 3:16-18");
  await page.getByRole("button", { name: "Go" }).click();
  await expect(page).toHaveURL(/\/bible\/john\/3#v16-18$/);
  for (const n of [16, 17, 18]) {
    await expect(page.locator(`#v${n}:visible`)).toHaveAttribute("data-highlighted", "");
  }
  await expect(page.locator("#v15:visible")).not.toHaveAttribute("data-highlighted");
  await expect(page.locator("#v19:visible")).not.toHaveAttribute("data-highlighted");
});

test("Read all of the chapter keeps the passage highlighted", async ({ page }) => {
  await page.goto("/passages/john-8-48-59");
  await page.getByRole("link", { name: "Read all of John 8" }).click();
  await expect(page).toHaveURL(/\/bible\/john\/8#v48-59$/);
  await expect(page.locator("#v58:visible")).toHaveAttribute("data-highlighted", "");
  await expect(page.locator("#v47:visible")).not.toHaveAttribute("data-highlighted");
});

test("the search box suggests questions and opens one with the keyboard", async ({ page }) => {
  await page.goto("/");
  const box = await questionSearch(page);
  await box.fill("resur");
  await expect(
    page.getByRole("option", { name: /Is the resurrection historical\?/ }),
  ).toBeVisible();
  await box.press("ArrowDown");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/questions\/is-the-resurrection-historical$/);
});

test("the verse lookup suggests books and fills one in", async ({ page }) => {
  await page.goto("/bible");
  const box = page.getByRole("combobox", { name: "Bible reference" });
  await box.fill("rom");
  await page.getByRole("option", { name: "Romans" }).click();
  await expect(box).toHaveValue("Romans ");
  await expect(box).toBeFocused();
  await box.pressSequentially("8:28");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/bible\/romans\/8#v28$/);
});

test("the verse lookup walks from book to chapter to verse", async ({ page }) => {
  await page.goto("/bible");
  const box = page.getByRole("combobox", { name: "Bible reference" });
  await box.fill("John 3");
  await page.getByRole("option", { name: /^John 3\b.*36 verses/ }).click();
  await expect(box).toHaveValue("John 3:");
  await box.pressSequentially("16");
  await page.getByRole("option", { name: "John 3:16" }).click();
  await expect(page).toHaveURL(/\/bible\/john\/3#v16$/);
});
