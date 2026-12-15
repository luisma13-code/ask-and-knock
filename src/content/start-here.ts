/**
 * The questions the home page's Ask section shows first, in this order: the ones
 * people most often bring and that open onto the rest. Pure module; slugs are
 * checked against /content in tests/unit/start-here.test.ts.
 */
export const START_HERE_QUESTIONS = [
  "does-god-exist",
  "is-the-resurrection-historical",
  "is-jesus-really-god",
  "is-the-bible-reliable",
  "why-does-god-allow-suffering-and-evil",
  "isnt-it-arrogant-to-say-jesus-is-the-only-way",
] as const;
