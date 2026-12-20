/** The nightly backup: what it writes must load again as the same content. */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parse } from "yaml";
import { readPublished, writeBackup } from "@/server/content/export";
import { readEvidence, readPassages, readQuestions } from "@/server/content/files";

const rows = [
  ...readQuestions().map((data) => ({ kind: "question" as const, slug: data.slug, data })),
  ...readPassages().map((data) => ({ kind: "passage" as const, slug: data.slug, data })),
  ...readEvidence().map((data) => ({ kind: "evidence" as const, slug: data.slug, data })),
];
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
    writeBackup(dir, rows);
    for (const { kind, slug, data } of rows) {
      const folder = kind === "evidence" ? kind : `${kind}s`;
      const file = readFileSync(join(dir, "content", folder, `${slug}.yaml`), "utf8");
      expect(parse(file)).toEqual(JSON.parse(JSON.stringify(data)));
    }
  });

  it("drops an entry that is no longer published", () => {
    writeBackup(dir, rows);
    writeBackup(dir, rows.slice(1));
    expect(readdirSync(join(dir, "content/questions"))).not.toContain(`${rows[0].slug}.yaml`);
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
