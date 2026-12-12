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
