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

test("without a share menu, Share copies the link and opens the picture", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
  });
  await page.goto("/questions/is-christmas-a-pagan-holiday");
  await page.getByRole("button", { name: "Share", exact: true }).click();

  const dialog = page.getByRole("dialog", { name: "Share" });
  await expect(dialog.getByRole("img", { name: /Is Christmas a pagan holiday/ })).toBeVisible();
  await dialog.getByRole("button", { name: "Copy link" }).click();
  await expect(dialog.getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "https://askandknock.com/questions/is-christmas-a-pagan-holiday",
  );

  const opened = page.waitForEvent("popup");
  await dialog.getByRole("link", { name: /View the story picture full size/ }).click();
  await expect(await opened).toHaveURL(/\/is-christmas-a-pagan-holiday\/story\.png$/);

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
  // The menu has its own way to copy, so there is no second button for it.
  await expect(page.getByRole("button", { name: "Copy link", exact: true })).toBeHidden();
  await page.getByRole("button", { name: "Choose an app" }).click();
  await expect(page).toHaveTitle("shared https://askandknock.com/christmas");

  await page.getByRole("button", { name: "Share and copy link" }).click();
  await expect(page).toHaveTitle("shared christmas-story.png");
  await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "https://askandknock.com/christmas",
  );
});

test("closing the share menu causes no error, and the window fits a narrow phone", async ({
  page,
}) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = () => Promise.reject(new DOMException("Closed", "AbortError"));
    // Copying finishes after the menu has closed.
    navigator.clipboard.writeText = () => new Promise((done) => setTimeout(done, 200));
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/questions/is-christmas-a-pagan-holiday");
  await page.getByRole("button", { name: "Share", exact: true }).click();

  const dialog = page.getByRole("dialog", { name: "Share" });
  await expect(dialog.getByRole("button", { name: "Share and copy link" })).toBeVisible();
  expect(await dialog.evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
  await dialog.getByRole("button", { name: "Share and copy link" }).click();
  await expect(dialog.getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the opening door shows until the picture has loaded", async ({ page }) => {
  let sendPicture = () => {};
  const held = new Promise<void>((resolve) => (sendPicture = resolve));
  await page.route("**/story.png", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/questions/is-christmas-a-pagan-holiday");
  await page.getByRole("button", { name: "Share", exact: true }).click();

  const door = page.getByRole("dialog", { name: "Share" }).locator(".door-opening");
  await expect(door).toBeVisible();
  sendPicture();
  await expect(page.getByRole("img", { name: /View the story picture/ })).toBeVisible();
  await expect(door).toBeHidden();
});
