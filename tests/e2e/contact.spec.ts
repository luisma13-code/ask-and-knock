import { expect, test } from "@playwright/test";
import { headerSearch } from "./site-search";

// These tests never press Send on a complete form: on a computer with the email
// settings in .env.local, that would send a real message. Unit tests cover sending.

test("an unanswered search can be suggested as a question", async ({ page }) => {
  await page.goto("/search?q=zzqxwv");
  await page.getByRole("link", { name: "Suggest this question" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Contact us" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Suggest a question" })).toBeChecked();
  await expect(page.getByLabel("What would you like answered?")).toHaveValue("zzqxwv");
  await expect(page.getByText("Your privacy:")).toBeVisible();
  await expect(page.locator("#contact-website")).toBeHidden();
});

test("a search with results still offers to suggest the exact question", async ({ page }) => {
  await page.goto("/search?q=Jesus");
  await expect(page.getByRole("link", { name: /Is Jesus really God\?/ })).toBeVisible();
  // The last one is under the results; the first is the line under the search box.
  await page.getByRole("main").getByRole("link", { name: "Suggest it" }).last().click();
  await expect(page.getByRole("radio", { name: "Suggest a question" })).toBeChecked();
  await expect(page.getByLabel("What would you like answered?")).toHaveValue("Jesus");
});

test("the Questions page offers to suggest a question, with an empty form", async ({ page }) => {
  await page.goto("/questions");
  await page.getByRole("main").getByRole("link", { name: "Suggest it" }).click();
  await expect(page.getByRole("radio", { name: "Suggest a question" })).toBeChecked();
  await expect(page.getByLabel("What would you like answered?")).toHaveValue("");
});

test("ministers must say who they are, and keep what they typed", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("link", { name: "we would love to hear from you" }).click();
  await expect(page.getByRole("radio", { name: "Help review answers" })).toBeChecked();
  await expect(page.getByLabel("Church or ministry")).toBeVisible();

  // Skip the browser's own checks to see the server's.
  await page.locator("main form").evaluate((f: HTMLFormElement) => (f.noValidate = true));
  const message = page.getByLabel(/Tell us about your ministry/);
  await message.fill("I would like to help.");
  await page.waitForTimeout(2100); // faster than this counts as a bot
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please add your name.")).toBeVisible();
  await expect(page.getByLabel("Name")).toBeFocused();
  await expect(message).toHaveValue("I would like to help.");
});

test("the footer and the sample ministers page link to the form", async ({ page }) => {
  await page.goto("/samples/ministers");
  await expect(page.getByRole("link", { name: "Offer to help" })).toHaveAttribute(
    "href",
    "/contact?kind=review",
  );
  await page.getByRole("contentinfo").getByRole("link", { name: "Contact us" }).click();
  await expect(page).toHaveURL(/\/contact$/);
});

test("the contact, privacy and terms pages show the contact email", async ({ page }) => {
  for (const path of ["/contact", "/privacy", "/terms"]) {
    await page.goto(path);
    await expect(
      page.getByRole("main").getByRole("link", { name: "hello@askandknock.com" }).first(),
    ).toHaveAttribute("href", "mailto:hello@askandknock.com");
  }
});

test("the line under the search box links to the suggestion form", async ({ page }) => {
  await page.goto("/");
  const box = await headerSearch(page);
  await box.focus();
  await page.locator("#nav-q-help").getByRole("link", { name: "Suggest it" }).click();
  await expect(page.getByRole("radio", { name: "Suggest a question" })).toBeChecked();
});
