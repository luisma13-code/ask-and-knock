import { expect, test } from "@playwright/test";

const NOTICE = /Sample page for demonstration/;

test("the sample review is labeled and leads to the sample minister", async ({ page }) => {
  await page.goto("/samples/reviewed-answer");
  await expect(page.getByText(NOTICE)).toBeVisible();
  await expect(page.getByText("Sample, not a real review")).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();

  await page.getByRole("link", { name: "Rev. Jane Doe (sample)" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "About the ministers" })).toBeVisible();
  await expect(page.getByText(NOTICE)).toBeVisible();
  await expect(page.getByRole("link", { name: /Give to this minister/ })).toHaveAttribute(
    "href",
    "https://example.com/",
  );
});

test("the real question page is still not reviewed", async ({ page }) => {
  await page.goto("/questions/why-did-jesus-have-to-die");
  await expect(page.getByText("Not yet reviewed by a minister.")).toBeVisible();
  await expect(page.getByText(/Jane Doe/)).toHaveCount(0);
});

test("the review label shows once per question, under the title", async ({ page }) => {
  // `npm run dev` always runs the minister demo. With it off the label is gone;
  // tests/unit/review.test.ts covers that.
  await page.goto("/questions/does-archaeology-support-the-bible"); // has evidence cards
  const label = page.getByText("Not yet reviewed by a minister.");
  await expect(label).toHaveCount(1);
  const title = await page.getByRole("heading", { level: 1 }).boundingBox();
  const shortAnswer = await page.getByText("The short answer", { exact: true }).boundingBox();
  const box = await label.boundingBox();
  expect(box!.y).toBeGreaterThan(title!.y);
  expect(box!.y).toBeLessThan(shortAnswer!.y);
});

test("passages and lists show no review label", async ({ page }) => {
  for (const path of ["/", "/questions", "/passages/acts-18-12-17", "/bible/john"]) {
    await page.goto(path);
    await expect(page.getByRole("main").getByText("Not yet reviewed by a minister.")).toHaveCount(
      0,
    );
  }
});
