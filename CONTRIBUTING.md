# Contributing

Thank you for helping! [Ask & Knock](https://askandknock.com) is a free library of short, cited answers to hard questions about Christianity, and anyone can help make it better. Luis reviews every change before it goes live.

## Ways to help

- Suggest a question people really ask, or a better source for an existing answer.
- Point out an answer that misstates what a source says. Accuracy matters more than anything else here.
- Fix a broken link, a typo or an accessibility problem.
- Ministers: offer to review answers through the site's [contact form](https://askandknock.com/contact?kind=review).

## How

- **Suggest a question or report an error:** [open an issue](../../issues/new/choose), or use the site's contact form if you don't have a GitHub account.
- **Propose an edit:** fork the repo, make your change on a new branch, and open a pull request that explains why. The [content guide](docs/CONTENT.md) explains the content files and how to add a question. For code, see the [development guide](docs/DEVELOPMENT.md).
- **Before you open it,** run `npm run content:check -- --strict`, `npm run lint` and `npm test`. The same checks run on every pull request.
- **Update the changelog:** if visitors or contributors would notice your change, add a line under "Unreleased" in [CHANGELOG.md](CHANGELOG.md).
- **Start each branch from `main`.** Every pull request is squashed into one commit, so its title and description become the commit message.

## Content

- **Sources:** use publishers that meet [our standard](docs/SOURCES.md). Write summaries in your own words and link to the original. If you must quote a source, quote only a sentence or two.
- **Scripture:** copy the exact Berean Standard Bible text. The content check prints it for you.
- **Tone:** be charitable and honest about other views. Where Scripture is plain, say "The Bible teaches." Where Christians who trust the Bible differ, describe each side from a named source. See [wording](docs/CONTENT.md#wording).
- **Reviews:** leave `reviewed_by` empty. It is filled in only after a minister has checked the answer.

## Licenses

By contributing, you agree that your code is licensed under [MIT](LICENSE) and your written content under [CC BY-SA 4.0](content/LICENSE).
