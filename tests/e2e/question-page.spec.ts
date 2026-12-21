import { expect, test } from "@playwright/test";

test("home lists questions and opens a question page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page
    .getByRole("link", { name: /Does God exist\?/ })
    .first()
    .click();

  await expect(page.getByRole("heading", { level: 1, name: "Does God exist?" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Start here" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Does God exist?", exact: true })).toHaveAttribute(
    "href",
    "https://www.bethinking.org/does-god-exist/does-god-exist",
  );
});

test("unknown question shows the not-found page", async ({ page }) => {
  // The page streams, so the first visit to a made-up address gets status 200 and
  // Next.js adds a noindex tag; it remembers the address, so later visits get 404.
  await page.goto("/questions/not-a-real-question");
  await expect(
    page.getByRole("heading", { level: 1, name: "We couldn’t find that page" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
  await page.getByRole("link", { name: "See all questions" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "All questions" })).toBeVisible();
});

test("a question explains a Hebrew word and links to the lexicon", async ({ page }) => {
  await page.goto("/questions/is-the-old-testament-god-different-from-the-new");
  const section = page.getByRole("region", { name: "In the original language" });
  await expect(section.getByText("hesed", { exact: true })).toBeVisible();
  await expect(section.locator('bdi[lang="he"]')).toBeVisible();
  await expect(section.getByRole("link").first()).toHaveAttribute("href", /^https:/);
});

test("an answer shows its key idea in bold and links to a passage", async ({ page }) => {
  await page.goto("/questions/why-did-jesus-have-to-die");
  await expect(page.locator("strong", { hasText: "took our place" })).toBeVisible();
  await page.getByRole("link", { name: "pierced for our transgressions" }).click();
  await expect(page).toHaveURL(/\/passages\/isaiah-53-1-6/);
});

test("a question shows the other ways people ask it", async ({ page }) => {
  await page.goto("/questions/does-god-exist");
  await expect(page.getByText("Also asked:")).toBeVisible();
  await expect(page.getByText(/Is God real\?/).first()).toBeVisible();
});
