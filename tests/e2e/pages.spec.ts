import { expect, test } from "@playwright/test";

test("the questions page lists every topic and opens a question", async ({ page }) => {
  await page.goto("/questions");
  await expect(page.getByRole("heading", { level: 1, name: "All questions" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(9);

  await page.getByRole("link", { name: "Why did Jesus have to die?" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Why did Jesus have to die?" }),
  ).toBeVisible();
});

test("a question's breadcrumb goes back to its topic", async ({ page }) => {
  await page.goto("/questions/does-god-exist");
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: /existence/ })
    .click();
  await expect(page).toHaveURL(/\/topics\/gods-existence$/);
  await expect(page.getByRole("heading", { level: 1, name: "God’s existence" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Does God exist\?/ })).toBeVisible();
});

test("the about page explains review and links from the footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "How answers are made" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "About Ask & Knock" })).toBeVisible();
  await expect(page.getByText("Not yet reviewed by a minister.")).toBeVisible();
  await expect(page.getByRole("link", { name: "we would love to hear from you" })).toHaveAttribute(
    "href",
    "/contact?kind=review",
  );
});

test("the standard page names the beliefs and the approved sources", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "What we believe" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "What we believe" })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByText("Your word is truth.")).toBeVisible();
  await expect(main.getByRole("link", { name: "Got Questions Ministries" })).toHaveAttribute(
    "href",
    "https://www.gotquestions.org/faith.html",
  );
  await expect(main.getByRole("list", { name: "Other perspectives" })).toContainText("O'Connor");
});

test("the site says ministerial review is still to come", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("main").getByText(/Ministerial review is coming soon/)).toBeVisible();
  await expect(
    page.getByRole("contentinfo").getByText(/Ministerial review is coming soon/),
  ).toBeVisible();

  await page.goto("/questions/does-god-exist");
  await expect(page.getByText("Not yet reviewed by a minister.").first()).toBeVisible();
});

test("the about page leads to what we believe", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText("What we believe");
  await page.getByRole("link", { name: "Read what we believe" }).click();
  await expect(page).toHaveURL(/\/standard$/);
});

test("visitors can reach the about page from the top bar and the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "About Ask & Knock" })).toBeVisible();

  await page.goto("/");
  await page.getByRole("link", { name: "Learn more about Ask & Knock" }).click();
  await expect(page).toHaveURL(/\/about$/);
});

test("the footer links to privacy, terms and Ko-fi", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByText(/doesn’t mean they endorse this site/)).toBeVisible();
  await expect(footer.getByRole("link", { name: "Support on Ko-fi" })).toHaveAttribute(
    "href",
    "https://ko-fi.com/askandknock",
  );

  await footer.getByRole("link", { name: "Privacy" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
  await page.getByRole("contentinfo").getByRole("link", { name: "Terms of use" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Terms of use" })).toBeVisible();
  await expect(page.getByRole("main").getByText(/not tax-deductible/)).toBeVisible();
});

test("public pages don't mention or link to GitHub", async ({ page }) => {
  for (const path of ["/", "/about", "/terms", "/privacy", "/contact", "/standard"]) {
    await page.goto(path);
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(page.getByText(/github/i)).toHaveCount(0);
  }
});

test("the suffering answer shows the crisis line", async ({ page }) => {
  await page.goto("/questions/where-is-god-when-i-am-suffering");
  await expect(page.getByRole("complementary", { name: "If you are in crisis" })).toContainText(
    "988",
  );
  await page.goto("/questions/does-god-exist");
  await expect(page.getByRole("complementary", { name: "If you are in crisis" })).toHaveCount(0);
});

test("search engines get a sitemap and robots.txt on the .com domain", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://askandknock.com/sitemap.xml");
  expect(robots).toContain("Disallow: /samples/");

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://askandknock.com/questions/does-god-exist</loc>");
  expect(sitemap).not.toContain("/samples/");
});

test("every kind of page names its own .com address as the canonical one", async ({ page }) => {
  const paths = [
    "/about",
    "/questions",
    "/questions/does-god-exist",
    "/seasons/christmas",
    "/passages/matthew-7-7-11",
    "/bible",
    "/bible/john",
    "/bible/john/3",
    "/standard",
    "/contact",
    "/privacy",
    "/terms",
    "/search",
    "/samples/ministers",
    "/samples/reviewed-answer",
  ];
  test.setTimeout(120_000); // the dev server compiles each page on its first visit
  const canonical = page.locator('link[rel="canonical"]');
  await page.goto("/");
  await expect(canonical).toHaveAttribute("href", /^https:\/\/askandknock\.com\/?$/);
  for (const path of paths) {
    await page.goto(path);
    await expect(canonical).toHaveAttribute("href", `https://askandknock.com${path}`);
  }
  await page.goto("/search?q=evil");
  await expect(canonical).toHaveAttribute("href", "https://askandknock.com/search");
});

test("the sitemap lists only final .com addresses", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
  expect(urls.length).toBeGreaterThan(200);
  expect(new Set(urls.map(String)).size).toBe(urls.length);
  for (const url of urls) {
    expect(url.origin).toBe("https://askandknock.com");
    expect(url.search + url.hash).toBe("");
    expect(url.pathname).not.toMatch(/^\/(search|samples|api)|.\/$/);
  }
});

test("structured data describes the site everywhere and the answer on its page", async ({
  page,
}) => {
  const types = async () => {
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    return blocks
      .map((text) => JSON.parse(text))
      .flatMap((data) => data["@graph"] ?? [data])
      .map((item) => item["@type"]);
  };
  await page.goto("/about");
  expect(await types()).toEqual(["Organization", "WebSite"]);

  await page.goto("/questions/does-god-exist");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect((await types()).toSorted()).toEqual(["Article", "Organization", "WebSite"]);
});

test("a question has its own share preview", async ({ page, request }) => {
  await page.goto("/questions/does-god-exist");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://askandknock.com/questions/does-god-exist",
  );
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(image).toContain("/questions/does-god-exist/opengraph-image");
  const res = await request.get(new URL(image!).pathname);
  expect(res.headers()["content-type"]).toBe("image/png");
});

// Pages with their own title and description for sharing lose the general picture,
// so each kind needs one of its own.
for (const path of ["/seasons/christmas", "/topics/science-and-faith"]) {
  test(`${path} has its own share preview`, async ({ page, request }) => {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image).toContain(`${path}/opengraph-image`);
    const res = await request.get(new URL(image!).pathname);
    expect(res.headers()["content-type"]).toBe("image/png");
  });
}

test("the home page headline fits on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(320);
});

test("a Bible chapter links to YouVersion to compare translations", async ({ page }) => {
  await page.goto("/bible/john/3");
  await expect(
    page.getByRole("link", { name: /Compare translations on YouVersion/ }),
  ).toHaveAttribute("href", "https://www.bible.com/bible/compare/JHN.3.1-36");
});

test("a chapter too long for YouVersion's compare page links to it in parts", async ({ page }) => {
  await page.goto("/bible/luke/24");
  await expect(
    page.getByRole("link", { name: /Compare verses 1–50 on YouVersion/ }),
  ).toHaveAttribute("href", "https://www.bible.com/bible/compare/LUK.24.1-50");
  await expect(
    page.getByRole("link", { name: /Compare verses 51–53 on YouVersion/ }),
  ).toHaveAttribute("href", "https://www.bible.com/bible/compare/LUK.24.51-53");
});
