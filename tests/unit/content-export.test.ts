/** The nightly backup: what it writes must load again as the same content. */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parse } from "yaml";
import {
  readPublished,
  readPublisherList,
  snapshotTarget,
  writeBackup,
} from "@/server/content/export";
import { readEvidence, readPassages, readPublishers, readQuestions } from "@/server/content/files";

const rows = [
  ...readQuestions().map((data) => ({ kind: "question" as const, slug: data.slug, data })),
  ...readPassages().map((data) => ({ kind: "passage" as const, slug: data.slug, data })),
  ...readEvidence().map((data) => ({ kind: "evidence" as const, slug: data.slug, data })),
];
const publishers = readPublishers();
const database = { url: "https://db.example", key: "public-key" };
const fetchMock = vi.fn<typeof fetch>();
let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "backup-"));
  vi.stubGlobal("fetch", fetchMock.mockReset());
});
afterEach(() => {
  rmSync(dir, { recursive: true });
  vi.unstubAllGlobals();
});

const answer = (page: object[], total: number) =>
  Response.json(page, { headers: { "content-range": `0-${page.length}/${total}` } });

describe("the backup", () => {
  it("saves every entry so that it reads back the same", () => {
    writeBackup(dir, rows, publishers);
    for (const { kind, slug, data } of rows) {
      const folder = kind === "evidence" ? kind : `${kind}s`;
      const file = readFileSync(join(dir, "content", folder, `${slug}.yaml`), "utf8");
      expect(parse(file)).toEqual(JSON.parse(JSON.stringify(data)));
    }
  });

  it("drops an entry that is no longer published", () => {
    writeBackup(dir, rows, publishers);
    writeBackup(dir, rows.slice(1), publishers);
    expect(readdirSync(join(dir, "content/questions"))).not.toContain(`${rows[0].slug}.yaml`);
  });

  it("saves the publisher list so that it reads back the same", () => {
    writeBackup(dir, rows, publishers);
    const file = readFileSync(join(dir, "content", "sources.yaml"), "utf8");
    expect(file).toMatch(/^# yaml-language-server: \$schema=_schema.yaml#\/definitions\/Sources\n/);
    expect(parse(file)).toEqual({ publishers: JSON.parse(JSON.stringify(publishers)) });
  });

  it("reads the publishers and refuses an empty list", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(publishers.map((data) => ({ data }))));
    expect(await readPublisherList(database)).toEqual(publishers);
    expect(String(fetchMock.mock.calls[0][0])).toContain("/rest/v1/publisher?");
    fetchMock.mockResolvedValueOnce(Response.json([]));
    await expect(readPublisherList(database)).rejects.toThrow("no publishers");
    fetchMock.mockResolvedValueOnce(Response.json([{ data: { name: "Nobody" } }]));
    await expect(readPublisherList(database)).rejects.toThrow();
  });

  it("keeps asking until it has every row", async () => {
    fetchMock
      .mockResolvedValueOnce(answer(rows.slice(0, 100), rows.length))
      .mockResolvedValueOnce(answer(rows.slice(100), rows.length));
    expect(await readPublished(database)).toEqual(rows);
    expect(String(fetchMock.mock.calls[1][0])).toContain("offset=100");
  });

  it("fails instead of saving a partial backup", async () => {
    fetchMock.mockResolvedValueOnce(answer([], 0));
    await expect(readPublished(database)).rejects.toThrow("no entries");
    fetchMock.mockResolvedValueOnce(answer(rows.slice(0, 5), 5)); // questions only
    await expect(readPublished(database)).rejects.toThrow('No published "passage"');
    fetchMock.mockResolvedValueOnce(new Response("down", { status: 503 }));
    await expect(readPublished(database)).rejects.toThrow("503");
  });
});

describe("snapshotTarget", () => {
  const settings = { SUPABASE_URL: "https://db.example", SUPABASE_PUBLISHABLE_KEY: "public-key" };

  it("copies the database on Vercel", () => {
    expect(snapshotTarget({ ...settings, VERCEL: "1" })).toEqual({ database });
  });

  it("leaves the files alone on a computer or in CI, even with database settings", () => {
    expect(snapshotTarget({ ...settings, CI: "true" })).toEqual({ skipped: "not on Vercel" });
  });

  it("can be asked for by hand", () => {
    expect(snapshotTarget({ ...settings, CONTENT_SNAPSHOT: "1" })).toEqual({ database });
  });

  it("skips a Vercel build without database settings, such as a fork's", () => {
    expect(snapshotTarget({ VERCEL: "1" })).toEqual({ skipped: "no database settings" });
  });
});
