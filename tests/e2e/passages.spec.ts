import { expect, test } from "@playwright/test";

test("a question shows full verses that open a Read in context page", async ({ page }) => {
  await page.goto("/questions/is-jesus-really-god");
  await expect(page.getByRole("heading", { name: "What the Bible says" })).toBeVisible();
  await expect(page.getByText("before Abraham was born, I am!")).toBeVisible();

  await page
    .getByRole("link", { name: "Read in context" })
    .and(page.locator('[href="/passages/john-8-48-59"]'))
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "John 8:48–59" })).toBeVisible();
  await expect(page.locator("#v58:visible")).toContainText("before Abraham was born, I am!");
  await expect(page.getByRole("heading", { name: "Study notes" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Barnes' Notes on John 8/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Is Jesus really God?" })).toBeVisible();
});

test("the chapter reader links to curated passages", async ({ page }) => {
  await page.goto("/bible/john/8");
  await page.getByRole("link", { name: "John 8:48–59 with study notes" }).click();
  await expect(page).toHaveURL(/\/passages\/john-8-48-59$/);
});

test("a question links to its related questions", async ({ page }) => {
  await page.goto("/questions/why-does-god-allow-suffering-and-evil");
  await expect(page.getByRole("heading", { name: "Related questions" })).toBeVisible();
  await page.getByRole("link", { name: "Where is God when I'm suffering?" }).click();
  await expect(page).toHaveURL(/\/questions\/where-is-god-when-i-am-suffering$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Where is God when I'm suffering?" }),
  ).toBeVisible();
});

test("a passage links to YouVersion, with or without an API key", async ({ page }) => {
  await page.goto("/passages/matthew-7-7-11");
  await expect(page.getByRole("link", { name: /Read on YouVersion/ })).toHaveAttribute(
    "href",
    "https://www.bible.com/bible/3034/MAT.7.7-11",
  );
  await expect(page.getByRole("heading", { name: "Compare translations" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^ESV/ })).toHaveAttribute(
    "href",
    "https://www.bible.com/bible/59/MAT.7.7-11",
  );
  await expect(page.getByRole("link", { name: /All translations/ })).toHaveAttribute(
    "href",
    "https://www.bible.com/bible/compare/MAT.7.7-11",
  );
});

test("the translations route gives nothing for unknown passages", async ({ request }) => {
  const res = await request.get("/api/translations/no-such-passage");
  expect(res.status()).toBe(404);
});

test("a passage tells search engines its breadcrumb trail", async ({ page }) => {
  await page.goto("/passages/john-8-48-59");
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const trail = blocks.map((b) => JSON.parse(b)).find((d) => d["@type"] === "BreadcrumbList");
  expect(trail.itemListElement.map((i: { name: string }) => i.name)).toEqual([
    "Bible",
    "John",
    "John 8:48–59",
  ]);
});
