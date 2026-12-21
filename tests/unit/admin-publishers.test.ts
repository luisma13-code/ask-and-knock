/** Changing the approved-source list on /admin/sources. */
import { describe, expect, it } from "vitest";
import {
  changedList,
  type PublisherFields,
  problemsForLiveContent,
  publisherFromForm,
} from "@/server/admin/publisher-changes";
import { readEvidence, readPublishers, readQuestions } from "@/server/content/files";

const fields = (f: Partial<PublisherFields>): PublisherFields => ({
  name: "New Ministry",
  kind: "approved",
  sites: "",
  channels: "",
  authors: "",
  statement: "https://new.org/faith",
  statement_from: "",
  note: "",
  checked_at: "2026-12-21",
  ...f,
});

const live = {
  questions: readQuestions().filter((q) => q.status === "published"),
  evidence: readEvidence().filter((e) => e.status === "published"),
};
const publishers = readPublishers();

describe("publisherFromForm", () => {
  it("tidies what the owner typed", () => {
    const { publisher } = publisherFromForm(
      fields({
        name: "  New Ministry ",
        sites: "https://www.New.org/about\nnew.co.uk, ",
        channels: "newministry\n@NewMinistry2",
        authors: "A. Writer",
      }),
    );
    expect(publisher).toEqual({
      name: "New Ministry",
      kind: "approved",
      sites: ["new.org", "new.co.uk"],
      channels: ["@newministry", "@NewMinistry2"],
      authors: ["A. Writer"],
      statement: "https://new.org/faith",
      checked_at: "2026-12-21",
    });
  });

  it("explains what's missing in the form's own words", () => {
    expect(publisherFromForm(fields({ statement: "" })).problems).toEqual([
      "Statement of faith: An approved publisher needs a statement of faith link.",
    ]);
    expect(publisherFromForm(fields({ name: "", checked_at: "soon" })).problems).toHaveLength(2);
    expect(publisherFromForm(fields({ sites: "org\ngood.org" })).problems).toEqual([
      'Websites: "org" isn\'t a web address like example.org.',
    ]);
    expect(publisherFromForm(fields({ channels: "@bad name" })).problems).toHaveLength(1);
    // Others need no statement.
    expect(publisherFromForm(fields({ kind: "reference", statement: "" })).publisher).toBeDefined();
  });
});

describe("changedList", () => {
  const [first, second] = publishers;

  it("adds, changes and removes", () => {
    const added = publisherFromForm(fields({})).publisher!;
    expect(changedList(publishers, null, added).list).toContainEqual(added);
    const renamed = { ...first, name: "Renamed" };
    expect(changedList(publishers, first.name, renamed).list.map((p) => p.name)).not.toContain(
      first.name,
    );
    expect(changedList(publishers, first.name, null).list).toHaveLength(publishers.length - 1);
  });

  it("refuses a name that's taken or a publisher that's gone", () => {
    expect(changedList(publishers, null, second).problem).toContain("already on the list");
    expect(changedList(publishers, first.name, { ...first, name: second.name }).problem).toContain(
      "already on the list",
    );
    expect(changedList(publishers, "Nobody", null).problem).toContain("no longer on the list");
  });
});

describe("problemsForLiveContent", () => {
  it("accepts the current list", () => {
    expect(problemsForLiveContent(publishers, live)).toEqual([]);
  });

  it("refuses to remove or rename a publisher that live answers use", () => {
    const gq = publishers.find((p) => p.name === "Got Questions Ministries")!;
    const without = publishers.filter((p) => p !== gq);
    const all = problemsForLiveContent(without, live, Infinity);
    expect(all.length).toBeGreaterThan(10);
    // One line per answer, and a short list.
    expect(new Set(all.map((l) => l.split('": ')[0])).size).toBe(all.length);
    const short = problemsForLiveContent(without, live);
    expect(short).toHaveLength(11);
    expect(short[10]).toBe(`And ${all.length - 10} more.`);
    const renamed = [...without, { ...gq, name: "GotQuestions" }];
    expect(problemsForLiveContent(renamed, live).join("\n")).toContain(
      '"Got Questions Ministries" isn\'t on the approved list',
    );
  });

  it("refuses to drop a museum that a find cites", () => {
    const museums = publishers.filter((p) => p.kind === "museum");
    const cited = museums.find(
      (m) =>
        problemsForLiveContent(
          publishers.filter((p) => p !== m),
          live,
        ).length > 0,
    );
    expect(cited).toBeDefined();
  });
});
