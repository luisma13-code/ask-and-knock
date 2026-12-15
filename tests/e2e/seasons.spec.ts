import { expect, test } from "@playwright/test";

// playwright.config.ts starts the site with SEASON=christmas, so these pass on any date.

test("the home page shows the Christmas panel above the topics", async ({ page }) => {
  await page.goto("/");
  const panel = page.getByRole("region", { name: /What happened in Bethlehem/ });
  await expect(panel).toBeVisible();
  await expect(panel.getByText(/a Savior has been born to you/)).toBeVisible();
  await expect(panel.getByRole("listitem").first()).toContainText(
    "What is the real meaning of Christmas?",
  );

  const topics = page.getByRole("heading", { name: "Start with these questions" });
  expect((await panel.boundingBox())!.y).toBeLessThan((await topics.boundingBox())!.y);

  await panel.getByRole("link", { name: /See all Christmas questions/ }).click();
  await expect(page).toHaveURL(/\/seasons\/christmas$/);
});

test("the Christmas page lists its questions and opens one", async ({ page }) => {
  await page.goto("/seasons/christmas");
  await expect(
    page.getByRole("heading", { level: 1, name: /What happened in Bethlehem/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Does Isaiah 7:14 say/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Does Isaiah 7:14 say/ })).toBeVisible();
  await expect(page.getByText("Not yet reviewed by a minister.").first()).toBeVisible();
});

test("the Christmas page is in the sitemap", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://askandknock.com/seasons/christmas</loc>");
});

test("a light holiday's page shows its verse and questions", async ({ page }) => {
  await page.goto("/seasons/martin-luther-king-jr-day");
  await expect(
    page.getByRole("heading", { level: 1, name: "Where does justice come from?" }),
  ).toBeVisible();
  await expect(page.getByText(/let justice roll on like a river/)).toBeVisible();
  await page.getByRole("link", { name: "What does the Bible say about racism?" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "What does the Bible say about racism?" }),
  ).toBeVisible();
});
