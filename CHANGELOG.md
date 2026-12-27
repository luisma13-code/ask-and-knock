# Changelog

Notable changes to [Ask & Knock](https://askandknock.com). The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Added

- A Share button on every question and season page. It opens your device's share menu, or copies the link in browsers without one. It also has a tall picture to post as a story.
- Short links to the season pages, such as [askandknock.com/christmas](https://askandknock.com/christmas).
- Each answer shows the other ways people ask its question ("Also asked") under the title.
- Breadcrumb trails for search results on Bible and passage pages.
- A private page where the owner reads, corrects and publishes draft answers. They go live in seconds, without a release.
- A nightly backup of every published answer, kept on the `content-backup` branch.
- A small home page section for the week of Martin Luther King Jr. Day, with five new questions on racism, justice, human rights, freedom and unjust laws.
- Two word studies: what the Bible means by "the Word" and what "blessed" means in the Beatitudes, with Greek and Hebrew notes and three new passage pages.
- "What is the Ethiopian Bible?", on its extra books, why they aren't canon and how to read them, with three new passage pages.
- A page for each of the nine topics, such as [Science and faith](https://askandknock.com/topics/science-and-faith), with a short introduction and the opening of every answer. A question's breadcrumb and the Questions page's topic headings now link to it.
- "Evidence from history" cards on four answers and five passages, each saying what a find shows and what it doesn't. The first six are the Pilate Stone, Tacitus, the Gallio inscription, Sennacherib's prism, the Great Isaiah Scroll and the Rylands fragment of John.
- A passage page for Acts 18:12–17, Paul before Gallio.
- A "Suggest it" link under search results and at the end of the Questions page, for when your exact question isn't there.
- Structured data that tells search engines and AI assistants what the site is, how to contact it and which sources each answer cites.
- A friendly "We couldn’t find that page" page with links back to the questions, the Bible and the home page, in place of the plain default.
- An answer can have a box under it with the tests historians use, how the Bible does on each one, and tables that compare it with other ancient records.
- Season and topic pages show a preview picture when their link is shared.

### Changed

- The preview picture that appears when a question's link is shared uses the site's heading font and shows only the question, without its topic.
- On the private page, a draft that changes a live answer shows the live and new wording side by side, with the changed words marked and a list of everything else that changes: the crisis line, links, bold, verses, notes, sources, resources and topic. Links to a passage page that isn't published yet jump to it further down the draft. Links, bold and verses look the way readers will see them, there and in the comparison.
- He, Him and His are capitalized when they mean God, Jesus or the Holy Spirit, on the home and About pages, in topic introductions and in the notes on Bible books. The content guide has the rule.
- Answers may run to 200 words (it was 170) before the content check asks to shorten them, and the About page says so.
- On the private page, drafts that change nothing but capital letters are grouped at the top and published with one button.
- Contributors: the first database prototype (Drizzle ORM, `src/server/db`, `drizzle/`) and an unused schemas file are gone; the `v0-db-prototype` tag keeps them. The old plans moved to `docs/archive/`, and Dependabot now proposes package updates each week, leaving out major versions except for Next.js.
- The live site now reads its questions, passages and finds from history from a database, the first step toward editing answers without a new release. The pages look the same, and a copy of the site still runs from the files alone.
- A shorter home page that follows Ask, Seek, Knock. Ask has a box with the search, how many questions and topics we've answered and six questions people often start with, then the season's panel. Seek has three short cards: Scripture (go to any verse), the trusted ministries behind the resources, and the finds from history.
- The Questions page has the search box at the top.
- Search now says what it is: the box reads "Search answered questions" with a short line under it that links to the suggestion form. When no answer closely matches, the results say "We haven't answered that exact question yet", show a few related answers and offer to suggest the question. Questions can list other phrasings (`also_asked`) so "Is God real?" finds "Does God exist?".
- If the database is down, search and the sitemap now fall back to the answers as of the last deploy instead of an older copy, and the nightly backup also runs the content checks on what is published.
- Answers now say what the Bible teaches and what the evidence shows, instead of "Christians believe" or "For Christians."
- Every answer now takes a clear stand on what Scripture teaches, and points to Jesus where it fits. "Do all religions lead to the same God?" ends by affirming that Jesus is the way, the truth and the life.
- Review labels and wording about ministers reviewing answers now show only in the minister demo (`SHOW_SAMPLE_PAGES`), and only once per question, under its title. The About page says every answer is checked against Scripture and the sources listed with it.
- Answers put one or two key ideas in bold and link to the Bible passages and related answers they mention.

### Fixed

- The YouVersion compare link on Bible chapters longer than 50 verses, such as Luke 24, no longer opens a not found page. Those chapters now have one link for each group of up to 50 verses.

### Removed

- The "Contribute on GitHub" links and mentions on the footer, About and Terms pages. To suggest a question or report an error, use the [contact form](https://askandknock.com/contact).

## 0.1.0 - 2026-12-13

The first public version.

### Added

- 69 questions with short, cited answers, all marked as not yet reviewed by a minister.
- A Bible reader with the Berean Standard Bible and study notes for all 66 books.
- Passage pages that show each verse in its context, with links to other translations on YouVersion.
- Hebrew and Greek word notes where the English hides a meaning.
- Search with suggestions that forgives typos.
- A written standard for sources, a "What we believe" statement, and a check that every source is on the approved list.
- A Christmas section that appears on the home page in season.
- A contact form, a link to Church Finder and a way to give toward hosting.
- Light and dark modes.
