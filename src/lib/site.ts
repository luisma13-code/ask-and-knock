/** The site's name, address and theme verse, kept in one place so every page matches. */
export const SITE = {
  name: "Ask & Knock",
  url: "https://askandknock.com",
  /**
   * The public contact address. Mail to it is forwarded to the team's inbox by a
   * service set up in the domain's DNS (see docs/DEVELOPMENT.md).
   */
  email: "hello@askandknock.com",
  /** The open-source code and content. */
  repo: "https://github.com/luisma13-code/ask-and-knock",
  /** Where visitors can give toward hosting. Always show GIVING_NOTICE (src/lib/legal.ts) beside it. */
  giving: "https://ko-fi.com/askandknock",
  description:
    "Ask your hard questions about Christianity. Short, cited answers with trusted resources from named ministries.",
} as const;

/**
 * A page description for search results and share previews: whole words, at most
 * about 160 characters, ending with an ellipsis when cut.
 */
export function shareDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "")}…`;
}

/** Quoted on /standard. A test checks it against the BSB text. */
export const STANDARD_VERSE = {
  reference: "John 17:17",
  text: "Sanctify them by the truth; Your word is truth.",
  href: "/bible/john/17",
} as const;

/** The verse the name comes from. tests/unit/site.test.ts checks it against the BSB text. */
export const THEME_VERSE = {
  reference: "Matthew 7:7",
  text: "Ask, and it will be given to you; seek, and you will find; knock, and the door will be opened to you.",
  href: "/passages/matthew-7-7-11",
} as const;
