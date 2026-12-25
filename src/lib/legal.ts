/**
 * Wording for the privacy page, terms page and footer, kept in one place so every
 * page says the same thing. Pure module: unit tested in tests/unit/legal.test.ts.
 */

/** Shown in the footer and on the terms page. docs/DEVELOPMENT.md says the same. */
export const NO_ENDORSEMENT =
  "Linking to a ministry, author or video doesn’t mean they endorse this site, and they aren’t responsible for our summaries.";

/**
 * Put this next to any giving link. Gifts aren't to a church or charity, so they
 * can't be tax-deductible, and the wording must never suggest they are.
 */
export const GIVING_NOTICE =
  "Gifts pay for the site’s hosting and upkeep. Ask & Knock is not a church or a registered charity, so gifts are not tax-deductible. Giving is never needed to use the site.";

/** The first questions about pain and suffering. Newer ones set `show_crisis_line`. They show the crisis line under the short answer. */
export const CRISIS_LINE_QUESTIONS: readonly string[] = [
  "where-is-god-when-i-am-suffering",
  "why-does-god-allow-suffering-and-evil",
];

export const showsCrisisLine = (q: { slug: string; show_crisis_line?: boolean }) =>
  q.show_crisis_line === true || CRISIS_LINE_QUESTIONS.includes(q.slug);

const CRISIS_WORDS =
  /suicid|self-harm|kill (?:my|him|her|your)sel|hopeless|depress|grie[fv]|abus(?:e|ive)|suffering/i;

/** Whether an answer may reach someone in crisis. Only a reminder: the owner decides. */
export const mentionsCrisis = (q: { question: string; answer_summary: string }) =>
  CRISIS_WORDS.test(`${q.question} ${q.answer_summary}`);

/** When the privacy page and terms page last changed. Update it with any change to them. */
export const POLICIES_UPDATED = "2026-12-25";
