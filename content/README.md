# Content files

`books/` and `_schema.yaml` are the real thing: edit them here.

`questions/`, `passages/`, `evidence/` and `sources.yaml` are a copy. The live site reads
these from the database, where the owner publishes and edits answers on the private page.
This copy is what CI, the tests and a fresh clone use, and it can be older than the site.

- **Newest version of every published answer:** the [`content-backup`](../../../tree/content-backup)
  branch, saved every night.
- **Propose a new question:** add a file here in a pull request, as the
  [content guide](../docs/CONTENT.md) explains. After it is merged, the owner imports it.
- **Fix an existing answer:** start from its file on `content-backup`, not this copy, or
  [report the error](../../../issues/new/choose).

Deployed builds replace this copy with the database's content first
(`scripts/content-snapshot.ts`), so the site's fallback is never older than the last deploy.
