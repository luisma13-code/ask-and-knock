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
  durationMinutes?: number;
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
  { slug: "cross-examined", name: "CrossExamined", websiteUrl: "https://crossexamined.org" },
  {
    slug: "give-me-an-answer",
    name: "Give Me An Answer",
    websiteUrl: "https://www.youtube.com/@GiveMeAnAnswer",
  },
  {
    slug: "godlogic",
    name: "GodLogic Apologetics",
    websiteUrl: "https://www.youtube.com/@GodLogicApologetics",
  },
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
  "Frank Turek": "cross-examined",
  "Cliffe & Stuart Knechtle": "give-me-an-answer",
  "Avery Austin (GodLogic)": "godlogic",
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
  // ---------- YouTube apologists (added 2026-11-25) ----------
  // Only videos uploaded by the official channels: Cross Examined (Frank Turek),
  // Give Me An Answer (Cliffe & Stuart Knechtle) and GodLogic Apologetics.
  // Channel and title confirmed with YouTube oEmbed; lengths from the video page.
  {
    slug: "turek-does-truth-exist-does-god-exist",
    title: "Does Truth Exist? Does God Exist?",
    url: "https://www.youtube.com/watch?v=G9pXJrJEUIs",
    type: "video",
    durationMinutes: 49,
    org: "cross-examined",
    creator: "Frank Turek",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A full talk that starts with whether truth can be known at all, then builds a step-by-step case that God exists, in the style of a college campus presentation.",
    links: [{ question: "does-god-exist", role: "go_deeper", rank: 4 }],
  },
  {
    slug: "turek-vs-hitchens-does-god-exist",
    title: "Does God Exist? (Frank Turek vs Christopher Hitchens)",
    url: "https://www.youtube.com/watch?v=S7WBEJJlYWU",
    type: "video",
    durationMinutes: 132,
    org: "cross-examined",
    creator: "Frank Turek",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "A full university debate between a Christian apologist and one of the best-known atheist writers, so both cases are heard at full strength.",
    links: [{ question: "does-god-exist", role: "other_view", rank: 1 }],
  },
  {
    slug: "knechtle-what-is-enough-evidence-for-god",
    title: "What Is Enough Evidence for a God? (Ole Miss)",
    url: "https://www.youtube.com/watch?v=ndx4_lw4HgY",
    type: "video",
    durationMinutes: 31,
    org: "give-me-an-answer",
    creator: "Cliffe & Stuart Knechtle",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Open-air conversations with university students about doubt and what kind of evidence for God would be enough, answered patiently and live.",
    links: [{ question: "does-god-exist", role: "go_deeper", rank: 5 }],
  },
  {
    slug: "turek-if-god-why-evil",
    title: "If God, Why Evil?",
    url: "https://crossexamined.org/if-god-why-evil-honoring-the-life-legacy-of-my-friend-charlie-kirk/",
    type: "video",
    org: "cross-examined",
    creator: "Frank Turek",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A recorded campus talk asking whether evil disproves God, why God would allow evil that seems pointless, and what God's final answer to evil is.",
    links: [{ question: "why-does-god-allow-suffering-and-evil", role: "go_deeper", rank: 2 }],
  },
  {
    slug: "knechtle-harvard-we-will-face-suffering",
    title: "In This Life We Will Face Suffering (Harvard)",
    url: "https://www.youtube.com/watch?v=wkbZ3v3fgqE",
    type: "video",
    durationMinutes: 33,
    org: "give-me-an-answer",
    creator: "Cliffe & Stuart Knechtle",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Harvard students press on why so many people suffer and on whether Jesus really claimed to be God; the answers come in real time, not from a script.",
    links: [
      { question: "why-does-god-allow-suffering-and-evil", role: "go_deeper", rank: 3 },
      { question: "is-jesus-really-god", role: "go_deeper", rank: 1 },
    ],
  },
  {
    slug: "turek-prove-resurrection-2-minutes",
    title: "How to Prove the Resurrection in Less Than 2 Minutes",
    url: "https://www.youtube.com/watch?v=tqeQpQdfnfc",
    type: "video",
    durationMinutes: 2,
    org: "cross-examined",
    creator: "Frank Turek",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A quick summary of the historical case for the resurrection and why it matters so much if it happened, or didn't.",
    links: [{ question: "is-the-resurrection-historical", role: "go_deeper", rank: 3 }],
  },
  {
    slug: "knechtle-resurrection-and-historical-jesus",
    title: "Is Faith Just Blind Foolishness? (University of Texas)",
    url: "https://www.youtube.com/watch?v=MG4BgCDFKlc",
    type: "video",
    durationMinutes: 39,
    org: "give-me-an-answer",
    creator: "Cliffe & Stuart Knechtle",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Students ask about the resurrection and the historical evidence for Jesus, and whether believing is reasonable or just blind faith.",
    links: [
      { question: "is-the-resurrection-historical", role: "go_deeper", rank: 4 },
      { question: "did-jesus-really-exist", role: "go_deeper", rank: 1 },
    ],
  },
  {
    slug: "godlogic-bible-study-jesus-is-god",
    title: "The Ultimate Bible Study to Prove That Jesus Is God",
    url: "https://www.youtube.com/watch?v=pOndWEohmkg",
    type: "video",
    durationMinutes: 126,
    org: "godlogic",
    creator: "Avery Austin (GodLogic)",
    audience: "intermediate",
    tradition: "Evangelical",
    summary:
      "A long livestream walking through the Bible passages Christians point to for the deity of Jesus, aimed at people who discuss this with Muslims and Jehovah's Witnesses.",
    links: [{ question: "is-jesus-really-god", role: "go_deeper", rank: 2 }],
  },
  {
    slug: "godlogic-debate-is-jesus-the-most-high-god",
    title: "Debate: Is Jesus the Most High God? (GodLogic vs an Orthodox Muslim)",
    url: "https://www.youtube.com/watch?v=-I2k2jtCpH0",
    type: "video",
    durationMinutes: 147,
    org: "godlogic",
    creator: "Avery Austin (GodLogic)",
    audience: "advanced",
    tradition: "Evangelical",
    summary:
      "A formal debate with a Muslim scholar on the deity of Jesus, useful for hearing the main Islamic objections and a Christian reply side by side.",
    links: [{ question: "is-jesus-really-god", role: "other_view" }],
  },
  {
    slug: "knechtle-what-is-a-false-religion",
    title: "What Is a False Religion? (Rutgers)",
    url: "https://www.youtube.com/watch?v=YfuhkE-iDrk",
    type: "video",
    durationMinutes: 31,
    org: "give-me-an-answer",
    creator: "Cliffe & Stuart Knechtle",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "Students ask how anyone can call a religion false and what makes Christianity different, in a respectful open-air conversation.",
    links: [{ question: "do-all-religions-lead-to-the-same-god", role: "go_deeper", rank: 3 }],
  },
  {
    slug: "godlogic-does-feeling-god-mean-religion-true",
    title: "Does Feeling God Mean Your Religion Is True?",
    url: "https://www.youtube.com/watch?v=s-ivfmGvjvk",
    type: "video",
    durationMinutes: 2,
    org: "godlogic",
    creator: "Avery Austin (GodLogic)",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A short clip on why a strong spiritual experience, on its own, can't settle which religion is true.",
    links: [{ question: "do-all-religions-lead-to-the-same-god", role: "objection", rank: 1 }],
  },
  {
    slug: "turek-atheists-have-no-basis-for-morality",
    title: "Atheists Have No Basis for Morality",
    url: "https://crossexamined.org/atheists-have-no-basis-for-morality/",
    type: "article",
    org: "cross-examined",
    creator: "Frank Turek",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "A short post from a campus event: when asked, students struggled to name an objective basis for morality without God, and Turek explains why he thinks there isn't one.",
    links: [{ question: "where-does-morality-come-from", role: "go_deeper", rank: 1 }],
  },
  {
    slug: "turek-tomb-of-priest-from-jesus-trial",
    title: "We Found the Tomb of the Priest from Jesus' Trial",
    url: "https://www.youtube.com/watch?v=stKcjzfwmak",
    type: "video",
    durationMinutes: 15,
    org: "cross-examined",
    creator: "Frank Turek",
    audience: "beginner",
    tradition: "Evangelical",
    summary:
      "On location in Jerusalem with an Israeli archaeologist, visiting a tomb believed to belong to Annas, the high priest named in the Gospel accounts of Jesus' trial.",
    links: [{ question: "can-we-trust-the-gospels", role: "go_deeper", rank: 2 }],
  },
];

/**
 * DRAFT short answers, written with AI assistance on 2026-11-25 at the
 * editor's request. They are deliberately brief and fair, and they show on the
 * site with a "Draft, not yet reviewed" label until a theological reviewer
 * approves them (question.answer_reviewed_at). The editor should rewrite them
 * in their own voice.
 */
export const DRAFT_SHORT_ANSWERS: Record<string, string> = {
  "does-god-exist":
    "Christians believe God exists, and they think the evidence makes that belief reasonable, not just a leap in the dark. Three common lines of reasoning: the universe had a beginning and needs a cause; its laws seem finely tuned for life; and right and wrong feel binding in a way that points beyond us. Thoughtful atheists answer each of these, and no argument forces belief. But many people find that, taken together, they make God the best explanation of the world we live in.",
  "why-does-god-allow-suffering-and-evil":
    "This is the hardest question, and Christians don't claim a full answer. Many point to free will: a world where people can truly love also lets them do real harm. Others note that God may have reasons we can't see, and that evil only counts as evil if there is a real standard of good. Above all, Christianity doesn't explain suffering from a distance. It says God entered it in Jesus, suffered alongside us, and promises a day when every wrong is put right.",
  "did-jesus-really-exist":
    "Yes. Almost all historians, whatever their beliefs, agree that Jesus of Nazareth was a real person. Besides the New Testament, which includes letters written within about 20 to 30 years of his death, he is mentioned by the Jewish historian Josephus and the Roman historian Tacitus. Scholars debate who Jesus was and what he did. Whether he existed is not seriously disputed in the field. That is why the more important question is what we make of him.",
  "is-the-resurrection-historical":
    "Christians claim the resurrection really happened, and they argue it is the best explanation of facts most historians accept: Jesus was crucified, his followers sincerely believed they saw him alive afterward, and the church grew rapidly in the city where he died. Skeptics offer other explanations, such as visions or legend. Historians can weigh evidence but can't prove a miracle like a lab result. Still, many find the alternatives harder to believe than the event itself.",
  "is-jesus-really-god":
    "Christians believe Jesus is fully God and fully human. They don't base this on one verse but on how Jesus acted: he forgave sins, accepted worship, and spoke of himself in ways his Jewish listeners took as claims to divinity. His first followers, devout monotheists, worshiped him within a few years of his death. Muslims, Jehovah's Witnesses and others read the evidence differently, so it is worth looking at the passages for yourself. Either way, Jesus doesn't leave room to be just a good teacher.",
  "is-the-bible-reliable":
    "It depends on what you mean by reliable. On whether we have what was originally written, the evidence is strong: thousands of early manuscripts let scholars rebuild the text with high confidence, and most differences between copies are minor. On history, many people, places and events in the Bible have been confirmed by archaeology and other sources, though some parts are debated. Whether it is God's word is a further question of faith. Still, it rests on a text that has been handed down with real care.",
  "can-we-trust-the-gospels":
    "There are good reasons to take the Gospels seriously as history. They were written within living memory of Jesus, they fit what we know of first-century Palestine in their names, places and customs, and they include awkward details that inventors would likely have left out. Their differences read like independent witnesses telling the same story. Scholars still debate who wrote each one and how to read particular passages. But they are among the best-attested documents from the ancient world.",
  "do-science-and-faith-conflict":
    "Not in the way people often assume. Modern science grew up largely among people who believed God made an orderly world worth studying, and many scientists today are Christians. Science explains how nature works; faith asks why there is a nature at all and what it is for. Real questions remain, especially about origins, and Christians don't all agree on them. But most of the tension comes from how particular findings or passages are interpreted, not from science and faith as such.",
  "do-all-religions-lead-to-the-same-god":
    "It is a generous idea, but the major religions disagree on basic questions: whether God is personal, whether God is one or many, who Jesus is, and what salvation means. They can't all be right about those things at once. Christianity's claim is specific: that God came to us in Jesus, so the way to God is a person rather than a path we climb. Christians can still respect people of other faiths, learn from them, and find truths they share.",
  "where-does-morality-come-from":
    "Almost everyone believes some things are really wrong, like cruelty to children, and not just a matter of taste. The question is what makes them wrong. Evolution and culture can explain how we came to have moral feelings, but not whether those feelings are true. Christians argue that objective right and wrong fit best with a good God whose character is the standard. Atheists can be deeply moral people; the question is what grounds morality, not who keeps it.",
};
