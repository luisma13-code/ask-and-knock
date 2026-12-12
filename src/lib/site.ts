/** The site's name, address and theme verse, kept in one place so every page matches. */
export const SITE = {
  name: "Ask & Knock",
  url: "https://askandknock.app",
  description:
    "Ask your hard questions about Christianity. Short, cited answers with trusted resources from named ministries.",
} as const;

/** The verse the name comes from. tests/unit/site.test.ts checks it against the BSB text. */
export const THEME_VERSE = {
  reference: "Matthew 7:7",
  text: "Ask, and it will be given to you; seek, and you will find; knock, and the door will be opened to you.",
  href: "/passages/matthew-7-7-11",
} as const;
