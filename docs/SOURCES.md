# Sources

Who we may link to, and how we decide. The list is in the database, where Luis changes it on the private page (`/admin/sources`); [`content/sources.yaml`](../content/sources.yaml) is a copy that the nightly backup keeps. The public version is the site's [What we believe](https://askandknock.com/standard) page.

## The standard

We hold to the historic Christian faith summed up in the Nicene Creed, with Scripture as the final authority. An approved publisher affirms these four points in a published statement:

1. One God in three persons: Father, Son and Holy Spirit.
2. Jesus Christ is fully God and fully man. He died for our sins and rose bodily.
3. Salvation is by grace, through faith in Christ.
4. The 66 books of the Bible are inspired by God and are the final authority.

Christians who share these points can still differ, for example on the age of the earth. Both sides can be approved.

CrossExamined and BibleProject publish shorter statements that don't spell out every point. Luis knows their work and approved them himself; `note` in the list records this.

## What each kind may do

| `kind`         | What it is                    | May be a source for an answer               | May be a resource card          |
| -------------- | ----------------------------- | ------------------------------------------- | ------------------------------- |
| `approved`     | Affirms the standard          | Yes. Every answer needs at least one        | Yes, in any section             |
| `reference`    | Scholarly facts, not doctrine | Yes, for history, manuscripts or words only | Yes, except as `start_here`     |
| `museum`       | Holds a find from history     | No. Only an evidence card, for that object  | No                              |
| `other_view`   | Someone who disagrees         | No                                          | Only under "Other perspectives" |
| `own_teaching` | Another group's own website   | Yes, only to show what that group teaches   | Only under "Other perspectives" |

`npm run content:check` enforces this table, and that every link is on the publisher's own site. `npm run content:links` checks that each video is on the publisher's own YouTube channel. Neither can tell whether a summary is faithful to its source. A person has to read for that.

## Evidence from history

Some answers and passages show a find, such as an inscription or a manuscript, on an "Evidence from history" card. Each find is one file in `content/evidence/`. History supports the Bible's people, places and events. It can't prove a miracle, and it never replaces Scripture. So every card follows these rules:

1. Write "fits" or "confirms that Pilate was governor," never "proves the Bible."
2. Always fill in `does_not_show`: what the find can't tell us. The check fails without it.
3. Give dates as a range or with "about," checked in two sources.
4. If specialists dispute a find, say so on the card. Leave out any find whose authenticity is in serious doubt.
5. Where Christians who trust the Bible differ, such as on the date of the Exodus, name each view.

**Museums:** we link to the Israel Museum, the British Museum and the John Rylands Library only as the source for the historical piece itself. We don't repeat or recommend what they say about the Bible, and the card tells the reader this. Adding another museum is Luis's decision.

## How to add a publisher

1. Find its statement of faith on its own website. If it has none, stop and ask Luis.
2. Read the whole statement and check all four points. Silence on a point is a question for Luis, not a yes.
3. Look for anything in its recent work that contradicts the statement.
4. Send Luis the statement link and what you checked. Luis decides, and adds it on the private page (`/admin/sources`) with today's date as "Last checked".

For a general publisher, such as a large book company, list the approved `authors`.

For one person without a published statement, use the statement of the church or school they belong to, and name it in `statement_from`. Luis approves each person himself.

## Checking again

Read each statement again once a year, and whenever a ministry changes leaders or its statement. Then update `checked_at`. If a publisher no longer meets the standard, remove it from the list. The content check then names every answer that still uses it.

Bible Hub hosts Thayer's Greek lexicon, whose editor was a Unitarian. It is fine for what a word means, but a note about who Christ is or what he did needs an approved source.
