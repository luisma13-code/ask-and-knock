import { expect, test } from "@playwright/test";

test("lookup jumps to a highlighted verse", async ({ page }) => {
  await page.goto("/bible");
  await page.getByRole("combobox", { name: "Bible reference" }).fill("John 3:16");
  await page.getByRole("button", { name: "Go" }).click();

  await expect(page).toHaveURL(/\/bible\/john\/3#v16$/);
  await expect(page.getByRole("heading", { level: 1, name: "John 3" })).toBeVisible();
  await expect(page.locator("#v16:visible")).toContainText("For God so loved the world");
});

test("an unknown reference shows a helpful message", async ({ page }) => {
  await page.goto("/bible");
  await page.getByRole("combobox", { name: "Bible reference" }).fill("Hezekiah 4:1");
  await page.getByRole("button", { name: "Go" }).click();
  await expect(page.getByText(/We couldn’t find “Hezekiah 4:1”/)).toBeVisible();
});

test("book page lists chapters and the reader links to the next chapter", async ({ page }) => {
  await page.goto("/bible/ruth");
  await expect(page.getByRole("heading", { name: "About Ruth" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /GotQuestions\.org: Summary of the Book of Ruth/ }),
  ).toHaveAttribute("href", "https://www.gotquestions.org/Book-of-Ruth.html");
  await page.getByRole("link", { name: "4", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ruth 4" })).toBeVisible();
  await page.getByRole("link", { name: "1 Samuel 1" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "1 Samuel 1" })).toBeVisible();
});

test("lookup works without JavaScript", async ({ request }) => {
  const res = await request.get("/bible/lookup?ref=Psalm+23", { maxRedirects: 0 });
  expect(res.status()).toBe(303);
  expect(res.headers().location).toMatch(/\/bible\/psalms\/23$/);
});

test("the reader says when a passage isn't in the earliest manuscripts", async ({ page }) => {
  await page.goto("/bible/mark/16");
  const note = page.getByRole("complementary", { name: "About this passage" });
  await expect(note).toContainText("Mark 16:9–20");
  await note.getByRole("link").click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Why are some verses missing from newer Bibles?" }),
  ).toBeVisible();

  await page.goto("/bible/john/3");
  await expect(page.getByRole("heading", { level: 1, name: "John 3" })).toBeVisible();
  await expect(note).toHaveCount(0);
});
