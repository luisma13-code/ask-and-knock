/**
 * Wording for the privacy page, terms page and footer, kept in one place so every
 * page says the same thing. Pure module: unit tested in tests/unit/legal.test.ts.
 */

/** Shown in the footer and on the terms page. The README says the same. */
export const NO_ENDORSEMENT =
  "Linking to a ministry, author or video doesn’t mean they endorse this site, and they aren’t responsible for our summaries.";

/**
 * Put this next to any giving link, whichever platform is chosen. Gifts go to the
 * site's owner as a person, not to a church or charity, so they can't be tax-deductible.
 */
export const GIVING_NOTICE =
  "Gifts go to Luis Alvarado, who runs this site, to pay for hosting and upkeep. Ask & Knock is not a church or a registered charity, so gifts are not tax-deductible. Giving is never needed to use the site.";

/** Questions about pain and suffering, which show the crisis line under the short answer. */
export const CRISIS_LINE_QUESTIONS: readonly string[] = [
  "where-is-god-when-i-am-suffering",
  "why-does-god-allow-suffering-and-evil",
];

export const showsCrisisLine = (slug: string) => CRISIS_LINE_QUESTIONS.includes(slug);

/** When the privacy page and terms page last changed. Update it with any change to them. */
export const POLICIES_UPDATED = "2026-12-12";
