import { expect, test } from "@playwright/test";

for (const path of ["/questions/is-christmas-a-pagan-holiday", "/seasons/christmas"]) {
  test(`${path} has a 1080×1920 story picture`, async ({ request }) => {
    const res = await request.get(`${path}/story.png`);
    expect(res.headers()["content-type"]).toBe("image/png");
    // A PNG states its width and height at bytes 16 and 20.
    const png = await res.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1920]);
  });
}

test("a question that doesn't exist has no story picture", async ({ request }) => {
  expect((await request.get("/questions/not-a-question/story.png")).status()).toBe(404);
});

test("/christmas opens the Christmas page", async ({ page }) => {
  await page.goto("/christmas");
  await expect(page).toHaveURL(/\/seasons\/christmas$/);
});

test("Share copies the question's link and saves its picture", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/questions/is-christmas-a-pagan-holiday");
  await page.getByRole("button", { name: "Share", exact: true }).click();

  const dialog = page.getByRole("dialog", { name: "Share" });
  await expect(dialog.getByRole("img", { name: /Is Christmas a pagan holiday/ })).toBeVisible();
  await dialog.getByRole("button", { name: "Copy link" }).click();
  await expect(dialog.getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "https://askandknock.com/questions/is-christmas-a-pagan-holiday",
  );

  const email = await dialog.getByRole("link", { name: "Email" }).getAttribute("href");
  expect(decodeURIComponent(email!)).toBe(
    "mailto:?subject=Is Christmas a pagan holiday?&body=Is Christmas a pagan holiday?\n" +
      "https://askandknock.com/questions/is-christmas-a-pagan-holiday",
  );
  await expect(dialog.getByRole("link", { name: "Facebook" })).toHaveAttribute(
    "href",
    /\?u=https%3A%2F%2Faskandknock\.com%2Fquestions%2Fis-christmas-a-pagan-holiday$/,
  );

  const download = page.waitForEvent("download");
  await dialog.getByRole("link", { name: "Save picture" }).click();
  expect((await download).suggestedFilename()).toBe("is-christmas-a-pagan-holiday-story.png");

  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("the device's share menu gets the season's short link, or its picture", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  // Test browsers have no share menu, so stand in for it and note what it was given.
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => {
      document.title = `shared ${data?.files?.[0]?.name ?? data?.url}`;
    };
  });
  await page.goto("/seasons/christmas");
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await page.getByRole("button", { name: "Choose an app" }).click();
  await expect(page).toHaveTitle("shared https://askandknock.com/christmas");

  await page.getByRole("button", { name: "Share and copy link" }).click();
  await expect(page).toHaveTitle("shared christmas-story.png");
  await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "https://askandknock.com/christmas",
  );
});
