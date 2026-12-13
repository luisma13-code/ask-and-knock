# Ask & Knock

[askandknock.com](https://askandknock.com) is a free website where someone types a hard question about Christianity and finds a short, cited answer, plus a few trusted articles, videos, podcasts and books from named ministries. The name comes from Matthew 7:7.

Good answers exist, but they are scattered across dozens of ministries and channels. This site gives people a place to start and sends them to the original sources.

## What's inside

- **Short answers** to common questions, each drawn from 2–3 cited sources. Where Christians disagree, the answer lays out the main views.
- **Scripture in context.** Every answer quotes full Bible verses that link to the surrounding passage, with study notes.
- **A Bible reader** with every chapter of the Berean Standard Bible.
- **Honest labels.** An answer says "Not yet reviewed by a minister." until one has checked it.

The content is plain YAML files in [`content/`](content/), so you can fix or add an answer without touching code. The site is built with Next.js and TypeScript, and needs no database.

## Run it locally

You need [Node.js](https://nodejs.org) 24 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Edit any file in `content/` and refresh to see the change.

## Contribute

Questions, corrections and better sources are all welcome, and ministers can offer to review answers. Start with [CONTRIBUTING.md](CONTRIBUTING.md), or [contact us](https://askandknock.com/contact) if you don't use GitHub.

| Guide                                    | What it covers                                             |
| ---------------------------------------- | ---------------------------------------------------------- |
| [Content guide](docs/CONTENT.md)         | The content files, and how to add a question step by step  |
| [Development guide](docs/DEVELOPMENT.md) | Project layout, commands, settings and how each part works |
| [Plan and roadmap](docs/V1-PLAN.md)      | What version 1 includes and what comes next                |
| [AGENTS.md](AGENTS.md)                   | Rules for AI assistants working in this repo               |

## License

- **Code:** [MIT](LICENSE), © 2026 Luis Alvarado.
- **Written content** in `content/` (answers, summaries and study notes): [Creative Commons Attribution-ShareAlike 4.0](content/LICENSE) (CC BY-SA 4.0). You may share and adapt it if you credit "Ask & Knock (askandknock.com)", link to the license, say what you changed, and share your version under the same license.
- **Not covered by either license:**
  - Scripture quotations and `data/bible/` are from the Berean Standard Bible, which is [in the public domain](https://berean.bible/terms.htm): "The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee."
  - Linked articles, videos, podcasts and books, their titles, and any short quotations from them belong to their authors and publishers. A link doesn't mean a ministry endorses this site.
