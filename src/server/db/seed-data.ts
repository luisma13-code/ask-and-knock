/**
 * Sample resources for the 10 launch questions (local development seed).
 *
 * Found with AI-assisted web search on 2026-11-25; every link was checked to
 * load that day. Summaries are short descriptions written for this site, not
 * copied text. They are DRAFTS for the editor and reviewers: before launch,
 * each item still needs human review (M6), and the editor rewrites the
 * summaries in their own words.
 *
 * Note: most sources are evangelical ministries. "Other perspectives" slots are
 * thin on purpose; reviewers should decide which outside voices belong there.
 */

export type SeedOrg = {
  slug: string;
  name: string;
  websiteUrl: string;
};

export type SeedResource = {
  slug: string;
  title: string;
  url: string;
  type: "article" | "video" | "podcast" | "book";
  org: string; // organization slug
  creator?: string; // creator name
  audience: "beginner" | "intermediate" | "advanced";
  tradition: string;
  summary: string;
  /** Question slug -> role on that question's page. */
  links: Array<{
    question: string;
    role: "start_here" | "go_deeper" | "objection" | "other_view";
    rank?: number;
  }>;
};

export const SEED_ORGS: SeedOrg[] = [
  {
    slug: "reasonable-faith",
    name: "Reasonable Faith",
    websiteUrl: "https://www.reasonablefaith.org",
  },
  { slug: "stand-to-reason", name: "Stand to Reason", websiteUrl: "https://www.str.org" },
  {
    slug: "got-questions",
    name: "Got Questions Ministries",
    websiteUrl: "https://www.gotquestions.org",
  },
  { slug: "bethinking", name: "bethinking.org (UCCF)", websiteUrl: "https://www.bethinking.org" },
  { slug: "biologos", name: "BioLogos", websiteUrl: "https://biologos.org" },
  {
    slug: "the-gospel-coalition",
    name: "The Gospel Coalition",
    websiteUrl: "https://www.thegospelcoalition.org",
  },
  { slug: "crossway", name: "Crossway", websiteUrl: "https://www.crossway.org" },
  {
    slug: "penguin-random-house",
    name: "Penguin Random House",
    websiteUrl: "https://www.penguinrandomhouse.com",
  },
  { slug: "lee-strobel", name: "Lee Strobel", websiteUrl: "https://leestrobel.com" },
  {
    slug: "faraday-institute",
    name: "The Faraday Institute for Science and Religion",
    websiteUrl: "https://www.faraday.cam.ac.uk",
  },
  { slug: "bart-ehrman", name: "The Bart Ehrman Blog", websiteUrl: "https://ehrmanblog.org" },
];

/** Creator name -> organization slug. */
export const SEED_CREATORS: Record<string, string> = {
  "William Lane Craig": "reasonable-faith",
  "Amy K. Hall": "stand-to-reason",
  "Brett Kunkle": "stand-to-reason",
  "Melinda Penner": "stand-to-reason",
  "Greg Koukl": "stand-to-reason",
  "Tim Barnett": "stand-to-reason",
  "Justin Taylor": "the-gospel-coalition",
  "Peter J. Williams": "crossway",
  "Timothy Keller": "penguin-random-house",
  "Lee Strobel": "lee-strobel",
  "Francis Collins": "faraday-institute",
  "Bart D. Ehrman": "bart-ehrman",
};

export const SEED_RESOURCES: SeedResource[] = [
  // ---------- Does God exist? ----------
  {
    slug: "bethinking-does-god-exist",
    title: "Does God exist?",
    url: "https://www.bethinking.org/does-god-exist/does-god-exist",
    type: "article",
    org: "bethinking",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "An accessible overview of the main reasons people give for believing in God, from the origin of the universe to morality, written for students and first-time questioners.",
    links: [{ question: "does-god-exist", role: "start_here" }],
  },
  {
    slug: "kalam-cosmological-argument-part-1",
    title: "The Kalam Cosmological Argument, Part 1: Scientific",
    url: "https://www.youtube.com/watch?v=6CulBuMCLg0",
    type: "video",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A short animated video explaining the argument that the universe had a beginning and therefore a cause, focusing on the scientific evidence for a beginning.",
    links: [{ question: "does-god-exist", role: "go_deeper", rank: 0 }],
  },
  {
    slug: "leibniz-contingency-argument",
    title: "Leibniz' Contingency Argument",
    url: "https://www.youtube.com/watch?v=FPCzEP0oD7I",
    type: "video",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      'An animated walk-through of the classic question "why is there something rather than nothing?" and why some philosophers think the answer points to God.',
    links: [{ question: "does-god-exist", role: "go_deeper", rank: 1 }],
  },
  {
    slug: "the-reason-for-god",
    title: "The Reason for God",
    url: "https://www.penguinrandomhouse.com/books/301318/the-reason-for-god-by-timothy-keller/",
    type: "book",
    org: "penguin-random-house",
    creator: "Timothy Keller",
    audience: "beginner",
    tradition: "Reformed",
    summary:
      "A New York pastor answers the most common doubts skeptics raise about Christianity, then lays out reasons for belief, drawing on conversations with his congregation.",
    links: [
      { question: "does-god-exist", role: "go_deeper", rank: 2 },
      { question: "do-all-religions-lead-to-the-same-god", role: "go_deeper", rank: 2 },
    ],
  },
  {
    slug: "craig-pigliucci-debate",
    title: "Does God Exist? The Craig–Pigliucci Debate",
    url: "https://www.reasonablefaith.org/media/debates/does-god-exist-the-craig-pigliucci-debate/",
    type: "article",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "advanced",
    tradition: "Evangelical",
    summary:
      "A public debate between a Christian philosopher and an atheist philosopher of science, useful for hearing the strongest case on both sides of the question.",
    links: [{ question: "does-god-exist", role: "other_view" }],
  },

  // ---------- Why does God allow suffering and evil? ----------
  {
    slug: "got-questions-why-does-god-allow-evil",
    title: "Why does God allow evil?",
    url: "https://www.gotquestions.org/God-allow-evil.html",
    type: "article",
    org: "got-questions",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A short answer centered on human free will, the consequences of sin, and the hope that God can bring good out of suffering, while admitting we don't always know why.",
    links: [{ question: "why-does-god-allow-suffering-and-evil", role: "start_here" }],
  },
  {
    slug: "suffering-and-evil-logical-problem",
    title: "Suffering and Evil: The Logical Problem",
    url: "https://www.reasonablefaith.org/media/other-videos/suffering-and-evil-the-logical-problem",
    type: "video",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "An animated video that asks whether God and evil are logically incompatible, and explains why many philosophers today think they are not.",
    links: [{ question: "why-does-god-allow-suffering-and-evil", role: "go_deeper", rank: 0 }],
  },
  {
    slug: "walking-with-god-through-pain-and-suffering",
    title: "Walking with God through Pain and Suffering",
    url: "https://www.penguinrandomhouse.com/books/305141/walking-with-god-through-pain-and-suffering-by-timothy-keller/9781594634406/",
    type: "book",
    org: "penguin-random-house",
    creator: "Timothy Keller",
    audience: "intermediate",
    tradition: "Reformed",
    summary:
      "Combines the intellectual problem of evil with pastoral help for people who are hurting, and includes stories from people walking through loss.",
    links: [{ question: "why-does-god-allow-suffering-and-evil", role: "go_deeper", rank: 1 }],
  },
  {
    slug: "got-questions-bad-things-good-people",
    title: "Why does God allow bad things to happen to good people?",
    url: "https://www.gotquestions.org/bad-things-good-people.html",
    type: "article",
    org: "got-questions",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      'Takes on the common objection that suffering seems unfair to innocent people, and questions the assumption behind the phrase "good people."',
    links: [{ question: "why-does-god-allow-suffering-and-evil", role: "objection" }],
  },

  // ---------- Did Jesus really exist? ----------
  {
    slug: "tgc-historical-evidence-jesus-existed",
    title:
      "Why a Skeptical Historian Was Shocked to Discover Some People Don't Believe That Jesus Ever Existed",
    url: "https://www.thegospelcoalition.org/blogs/justin-taylor/the-historical-evidence-of-the-existence-of-jesus-of-nazareth/",
    type: "article",
    org: "the-gospel-coalition",
    creator: "Justin Taylor",
    audience: "beginner",
    tradition: "Reformed",
    summary:
      "Explains why nearly all historians, including skeptical ones, agree that Jesus of Nazareth was a real person, and points to the sources they rely on.",
    links: [{ question: "did-jesus-really-exist", role: "start_here" }],
  },
  {
    slug: "the-case-for-christ",
    title: "The Case for Christ",
    url: "https://leestrobel.com/books",
    type: "book",
    org: "lee-strobel",
    creator: "Lee Strobel",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A former legal journalist and atheist interviews scholars about the evidence for Jesus, written like an investigation. A popular first book for skeptics.",
    links: [
      { question: "did-jesus-really-exist", role: "go_deeper" },
      { question: "is-the-resurrection-historical", role: "go_deeper", rank: 2 },
    ],
  },
  {
    slug: "ehrman-did-jesus-exist",
    title: 'My Book "Did Jesus Exist?" (an answer to the mythicists)',
    url: "https://ehrmanblog.org/my-book-did-jesus-exist-an-answer-to-the-mythicists/",
    type: "article",
    org: "bart-ehrman",
    creator: "Bart D. Ehrman",
    audience: "intermediate",
    tradition: "Agnostic scholar",
    summary:
      "A well-known agnostic New Testament scholar explains why he wrote a book defending the historical existence of Jesus against those who deny it.",
    links: [{ question: "did-jesus-really-exist", role: "other_view" }],
  },

  // ---------- Is the resurrection historical? ----------
  {
    slug: "str-resurrection-real-event",
    title: "The Resurrection Was a Real Event in History",
    url: "https://www.str.org/w/the-resurrection-was-a-real-event-in-history",
    type: "article",
    org: "stand-to-reason",
    creator: "Amy K. Hall",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Shows that the earliest Christians believed in a bodily resurrection, using an early creed in 1 Corinthians 15, and looks at why alternative theories fall short.",
    links: [{ question: "is-the-resurrection-historical", role: "start_here" }],
  },
  {
    slug: "case-for-resurrection-2-minutes",
    title: "Case for the Resurrection in 2 Minutes",
    url: "https://www.reasonablefaith.org/videos/short-videos/case-for-the-resurrection-in-2-minutes",
    type: "video",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A two-minute summary of the historical facts most scholars accept about Jesus' death and the events that followed, and the question of how best to explain them.",
    links: [{ question: "is-the-resurrection-historical", role: "go_deeper", rank: 0 }],
  },
  {
    slug: "str-the-eyewitnesses",
    title: "The Eyewitnesses",
    url: "https://www.str.org/w/the-eyewitnesses",
    type: "article",
    org: "stand-to-reason",
    creator: "Brett Kunkle",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "Walks through each group of witnesses Paul lists in 1 Corinthians 15 and asks how well each fits with a real resurrection.",
    links: [{ question: "is-the-resurrection-historical", role: "go_deeper", rank: 1 }],
  },
  {
    slug: "str-jesus-recycled-redeemer",
    title: "Jesus, Recycled Redeemer?",
    url: "https://www.str.org/w/jesus-recycled-redeemer-",
    type: "article",
    org: "stand-to-reason",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "Responds to the claim that the resurrection story was borrowed from ancient dying-and-rising god myths.",
    links: [{ question: "is-the-resurrection-historical", role: "objection" }],
  },

  // ---------- Is Jesus really God? ----------
  {
    slug: "str-where-did-jesus-claim-to-be-god",
    title: "Where Did Jesus Claim to Be God?",
    url: "https://www.str.org/w/where-did-jesus-claim-to-be-god-",
    type: "article",
    org: "stand-to-reason",
    creator: "Melinda Penner",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      'Explains that Jesus usually claimed divinity through actions and titles his Jewish audience understood, such as forgiving sins and using "I am."',
    links: [{ question: "is-jesus-really-god", role: "start_here" }],
  },
  {
    slug: "str-jesus-unique-claims",
    title: "Jesus' Unique Claims About Himself",
    url: "https://www.str.org/w/jesus-unique-claims-about-himself",
    type: "article",
    org: "stand-to-reason",
    creator: "Greg Koukl",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A compact list of what Jesus said about himself in the Gospels, with the verses for each.",
    links: [{ question: "is-jesus-really-god", role: "go_deeper" }],
  },
  {
    slug: "str-response-alex-oconnor-jesus-deity",
    title: "A Response to Alex O'Connor on Jesus' Deity",
    url: "https://www.str.org/w/a-response-to-alex-o-connor-on-jesus-deity",
    type: "article",
    org: "stand-to-reason",
    creator: "Tim Barnett",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "Takes up a popular skeptic's argument that Jesus denies being God in John 10, and offers a different reading of the passage.",
    links: [{ question: "is-jesus-really-god", role: "objection", rank: 0 }],
  },
  {
    slug: "str-can-god-have-a-god",
    title: "Can God Have a God?",
    url: "https://www.str.org/w/can-god-have-a-god-",
    type: "article",
    org: "stand-to-reason",
    creator: "Tim Barnett",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      'Answers the objection that Jesus calls the Father "my God," explaining it in light of Jesus being both human and divine.',
    links: [{ question: "is-jesus-really-god", role: "objection", rank: 1 }],
  },

  // ---------- Is the Bible reliable? ----------
  {
    slug: "got-questions-is-the-bible-reliable",
    title: "Is the Bible reliable?",
    url: "https://www.gotquestions.org/Bible-reliable.html",
    type: "article",
    org: "got-questions",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A short overview of manuscript evidence, archaeology and the dating of the New Testament, arguing the Bible holds up when judged like other ancient texts.",
    links: [{ question: "is-the-bible-reliable", role: "start_here" }],
  },
  {
    slug: "crossway-podcast-how-reliable-is-the-new-testament",
    title: "Podcast: How Reliable Is the New Testament?",
    url: "https://www.crossway.org/articles/podcast-how-reliable-is-the-new-testament-peter-williams/",
    type: "podcast",
    org: "crossway",
    creator: "Peter J. Williams",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "A Cambridge New Testament scholar discusses how the New Testament was copied and why scholars can be confident about what it originally said.",
    links: [{ question: "is-the-bible-reliable", role: "go_deeper" }],
  },
  {
    slug: "got-questions-bible-corrupted",
    title: "Has the Bible been corrupted, altered, edited, revised, or tampered with?",
    url: "https://www.gotquestions.org/Bible-corrupted.html",
    type: "article",
    org: "got-questions",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Addresses the common claim that the Bible was changed over the centuries, looking at how copies compare with one another.",
    links: [{ question: "is-the-bible-reliable", role: "objection" }],
  },

  // ---------- Can we trust the Gospels? ----------
  {
    slug: "crossway-how-did-jesus-stories-get-passed-on",
    title: "How Did Jesus's Stories Get Passed On?",
    url: "https://www.crossway.org/articles/how-did-jesuss-stories-get-passed-on/",
    type: "article",
    org: "crossway",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Explains how the accounts of Jesus' life were remembered and handed on before and as the Gospels were written.",
    links: [{ question: "can-we-trust-the-gospels", role: "start_here" }],
  },
  {
    slug: "can-we-trust-the-gospels-book",
    title: "Can We Trust the Gospels?",
    url: "https://www.crossway.org/books/can-we-trust-the-gospels-tpb-2/",
    type: "book",
    org: "crossway",
    creator: "Peter J. Williams",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "A short book by a New Testament scholar weighing non-Christian sources, how well the Gospels fit their setting, and how the texts were passed down.",
    links: [
      { question: "can-we-trust-the-gospels", role: "go_deeper", rank: 0 },
      { question: "is-the-bible-reliable", role: "go_deeper", rank: 1 },
    ],
  },
  {
    slug: "got-questions-when-were-gospels-written",
    title: "When were the Gospels written?",
    url: "https://www.gotquestions.org/when-Gospels-written.html",
    type: "article",
    org: "got-questions",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Looks at the evidence for when each Gospel was written and why the timing matters for questions about reliability.",
    links: [{ question: "can-we-trust-the-gospels", role: "go_deeper", rank: 1 }],
  },

  // ---------- Do science and faith conflict? ----------
  {
    slug: "biologos-are-science-and-christianity-at-war",
    title: "Are science and Christianity at war?",
    url: "https://biologos.org/common-questions/are-science-and-christianity-at-war",
    type: "article",
    org: "biologos",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      'Questions the popular "warfare" story about science and faith, while being honest about the specific topics where Christians feel tension.',
    links: [{ question: "do-science-and-faith-conflict", role: "start_here" }],
  },
  {
    slug: "biologos-can-science-and-scripture-be-reconciled",
    title: "Can science and Scripture be reconciled?",
    url: "https://biologos.org/common-questions/can-science-and-scripture-be-reconciled",
    type: "article",
    org: "biologos",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "Argues that apparent conflicts usually sit at the level of human interpretation, of nature or of Scripture, rather than between the two themselves.",
    links: [{ question: "do-science-and-faith-conflict", role: "go_deeper", rank: 0 }],
  },
  {
    slug: "language-of-god-human-genome",
    title: "The Language of God: A Believer Looks at the Human Genome",
    url: "https://www.youtube.com/watch?v=TFPLdJoUW0A",
    type: "video",
    org: "faraday-institute",
    creator: "Francis Collins",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "The scientist who led the Human Genome Project describes how he came to faith and why he sees no conflict between his science and his belief.",
    links: [{ question: "do-science-and-faith-conflict", role: "go_deeper", rank: 1 }],
  },
  {
    slug: "fine-tuning-of-the-universe",
    title: "The Fine-Tuning of the Universe",
    url: "https://www.youtube.com/watch?v=EE76nwimuT0",
    type: "video",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "An animated video on why the physical constants seem finely balanced for life, and what explanations are on offer.",
    links: [
      { question: "do-science-and-faith-conflict", role: "go_deeper", rank: 2 },
      { question: "does-god-exist", role: "go_deeper", rank: 3 },
    ],
  },

  // ---------- Do all religions lead to the same God? ----------
  {
    slug: "str-religions-cant-all-be-true",
    title: "Contradictory Religions Can't All Be True",
    url: "https://www.str.org/w/religions-can-t-all-be-true",
    type: "article",
    org: "stand-to-reason",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Explains why religions that make opposite claims about God and salvation cannot all be right at the same time.",
    links: [{ question: "do-all-religions-lead-to-the-same-god", role: "start_here" }],
  },
  {
    slug: "bethinking-is-christianity-the-only-way",
    title: "Is Christianity the Only Way?",
    url: "https://www.bethinking.org/is-christianity-the-only-way/article",
    type: "article",
    org: "bethinking",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A collection of articles on religious pluralism and the claim that Jesus is the way to God, written for students and general readers.",
    links: [{ question: "do-all-religions-lead-to-the-same-god", role: "go_deeper", rank: 0 }],
  },
  {
    slug: "tgc-are-there-many-ways-to-god",
    title: "Are There Many Ways to God?",
    url: "https://au.thegospelcoalition.org/article/are-there-many-ways-to-god/",
    type: "article",
    org: "the-gospel-coalition",
    audience: "beginner",
    tradition: "Reformed",
    summary:
      'Points out that not all religions are even trying to reach God, and asks whether "many ways" is as open-minded as it sounds.',
    links: [{ question: "do-all-religions-lead-to-the-same-god", role: "go_deeper", rank: 1 }],
  },
  {
    slug: "got-questions-so-many-religions",
    title: "Why are there so many religions? Do all religions lead to God?",
    url: "https://www.gotquestions.org/so-many-religions.html",
    type: "article",
    org: "got-questions",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Takes on the objection that so many religions must mean none is uniquely true, and offers a reason why people have so many beliefs about God.",
    links: [{ question: "do-all-religions-lead-to-the-same-god", role: "objection" }],
  },

  // ---------- Where does morality come from? ----------
  {
    slug: "str-where-do-moral-laws-come-from",
    title: "Where Do Moral Laws Come From?",
    url: "https://www.str.org/w/where-do-moral-laws-come-from-",
    type: "article",
    org: "stand-to-reason",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      'Introduces the "grounding problem": if moral rules are real, what makes them binding, and does that point to a moral lawgiver?',
    links: [{ question: "where-does-morality-come-from", role: "start_here" }],
  },
  {
    slug: "moral-argument-animated",
    title: "The Moral Argument",
    url: "https://www.youtube.com/watch?v=OxiAikEk2vU",
    type: "video",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "An animated video explaining the argument that objective moral values and duties are best explained by God.",
    links: [{ question: "where-does-morality-come-from", role: "go_deeper" }],
  },
  {
    slug: "bethinking-did-morals-evolve",
    title: "Did Morals Evolve?",
    url: "https://www.bethinking.org/morality/did-morals-evolve",
    type: "article",
    org: "bethinking",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "Considers the claim that evolution explains morality, and asks whether that explains where morals came from or whether they are actually binding.",
    links: [{ question: "where-does-morality-come-from", role: "objection" }],
  },
  {
    slug: "craig-taylor-debate-basis-of-morality",
    title: "Is the Basis of Morality Natural or Supernatural? The Craig–Taylor Debate",
    url: "https://www.reasonablefaith.org/media/debates/is-the-basis-of-morality-natural-or-supernatural-the-craig-taylor-debate",
    type: "article",
    org: "reasonable-faith",
    creator: "William Lane Craig",
    audience: "advanced",
    tradition: "Evangelical",
    summary:
      "A debate transcript between a Christian philosopher and a secular philosopher who argues that moral rules are human conventions.",
    links: [{ question: "where-does-morality-come-from", role: "other_view" }],
  },
];
