import { expect, test } from "@playwright/test";
import { questionSearch } from "./site-search";

test("searching from the home page shows results", async ({ page }) => {
  await page.goto("/");
  const box = await questionSearch(page);
  await box.fill("Jesus");
  await box.press("Enter");

  await expect(page).toHaveURL(/\/search\?q=Jesus/);
  await expect(page.getByRole("heading", { name: "Questions" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Is Jesus really God\?/ })).toBeVisible();
});

test("a misspelled search still finds the question", async ({ page }) => {
  await page.goto("/search?q=ressurection");
  await expect(
    page.getByRole("link", { name: /Is the resurrection historical\?/ }).first(),
  ).toBeVisible();
});

test("no results shows a friendly empty state with suggestions", async ({ page }) => {
  await page.goto("/search?q=zzqxwv");
  await expect(page.getByText("No results for “zzqxwv”")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "We don’t have an answer for that yet" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Does God exist?" })).toBeVisible();
});

test("the footer starts below the fold so results don't push it (no layout shift)", async ({
  page,
}) => {
  await page.goto("/search?q=hell");
  const footer = await page.locator("footer").boundingBox();
  const viewport = page.viewportSize()!;
  expect(footer!.y).toBeGreaterThanOrEqual(viewport.height);
});

test("a question we haven't answered says so, with related answers and a suggest link", async ({
  page,
}) => {
  await page.goto("/search?q=" + encodeURIComponent("Is it ok to go to a strip club?"));
  await expect(
    page.getByRole("heading", { name: "We haven’t answered that exact question yet" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Related answers" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Resources" })).toHaveCount(0);
  await page.getByRole("link", { name: "Suggest this question" }).click();
  await expect(page.getByLabel("What would you like answered?")).toHaveValue(
    "Is it ok to go to a strip club?",
  );
});

test("another way of asking finds the answer first", async ({ page }) => {
  await page.goto("/search?q=" + encodeURIComponent("Is God real?"));
  await expect(page.getByRole("heading", { name: "Questions" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem").first()).toContainText(
    "Does God exist?",
  );
});

test("the search box says it searches answered questions", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByPlaceholder("Search answered questions")).toBeVisible();
  await expect(page.locator("#q-help")).toContainText("Finds answers already in our library.");
});

test("the Questions page has the search box too", async ({ page }) => {
  await page.goto("/questions");
  const box = await questionSearch(page);
  await box.fill("resur");
  await box.press("ArrowDown");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/questions\/is-the-resurrection-historical$/);
});

test("the header has no search box", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner").getByRole("search")).toHaveCount(0);
});
