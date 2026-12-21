/** The database reader, against a stand-in for Supabase's REST API. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { databaseContentSource, listDatabasePublishers } from "@/server/content/database";
import { readPublishers } from "@/server/content/files";
import { databaseConfig } from "@/server/content/database-config";
import { fileContentSource } from "@/server/content/source";

// These only work inside Next.js; caching itself isn't what's tested here.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const fetchMock = vi.fn<typeof fetch>();

/** Answers like the database would, with the rows in reverse to prove we sort them. */
async function answerFromFiles(input: Parameters<typeof fetch>[0]) {
  const kind = new URL(String(input)).searchParams.get("kind");
  const entries =
    kind === "eq.question"
      ? await fileContentSource.listQuestions()
      : kind === "eq.passage"
        ? await fileContentSource.listPassages()
        : await fileContentSource.listEvidence();
  return Response.json(entries.map((data) => ({ data })).toReversed());
}

beforeEach(() => {
  vi.stubEnv("SUPABASE_URL", "https://db.example");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "public-key");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset().mockImplementation(answerFromFiles);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("database content source", () => {
  it("returns exactly what the files return, in the same order", async () => {
    expect(await databaseContentSource.listQuestions()).toEqual(
      await fileContentSource.listQuestions(),
    );
    expect(await databaseContentSource.listPassages()).toEqual(
      await fileContentSource.listPassages(),
    );
    expect(await databaseContentSource.listEvidence()).toEqual(
      await fileContentSource.listEvidence(),
    );
  });

  it("asks for published entries only, with the public key", async () => {
    await databaseContentSource.listQuestions();
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("https://db.example/rest/v1/content_entry");
    expect(String(url)).toContain("status=eq.published");
    expect(new Headers(init?.headers).get("apikey")).toBe("public-key");
  });

  it("finds one entry by slug, or null", async () => {
    expect((await databaseContentSource.getQuestion("does-god-exist"))?.slug).toBe(
      "does-god-exist",
    );
    expect(await databaseContentSource.getQuestion("no-such-question")).toBeNull();
    expect(await databaseContentSource.getPassage("no-such-passage")).toBeNull();
  });

  it("keeps the same array while the content is unchanged, so search reuses its index", async () => {
    const first = await databaseContentSource.listQuestions();
    expect(await databaseContentSource.listQuestions()).toBe(first);
  });

  it("fails rather than showing an empty or broken site", async () => {
    fetchMock.mockResolvedValueOnce(new Response("no", { status: 503 }));
    await expect(databaseContentSource.listQuestions()).rejects.toThrow("503");
    fetchMock.mockResolvedValueOnce(Response.json([]));
    await expect(databaseContentSource.listQuestions()).rejects.toThrow("no published");
    fetchMock.mockResolvedValueOnce(Response.json([{ data: { slug: "half-an-entry" } }]));
    await expect(databaseContentSource.listQuestions()).rejects.toThrow();
  });
});

describe("databaseConfig", () => {
  it("needs both an address and a public key", () => {
    expect(databaseConfig({})).toBeNull();
    expect(databaseConfig({ SUPABASE_URL: "https://db.example" })).toBeNull();
    expect(
      databaseConfig({ SUPABASE_URL: "https://db.example", SUPABASE_PUBLISHABLE_KEY: "k" }),
    ).toEqual({ url: "https://db.example", key: "k" });
  });

  it("never picks up a secret key", () => {
    expect(
      databaseConfig({ SUPABASE_URL: "https://db.example", SUPABASE_SECRET_KEY: "secret" }),
    ).toBeNull();
  });
});

describe("search while the database is down", () => {
  /** A fresh copy of the module, which picks its source when it loads. */
  async function freshSource() {
    vi.resetModules();
    vi.spyOn(console, "error").mockImplementation(() => {});
    return import("@/server/content/source");
  }

  it("uses the files, then doesn't wait for the database again right away", async () => {
    fetchMock.mockRejectedValue(new Error("down"));
    const source = await freshSource();
    expect(source.content).not.toBe(source.fileContentSource);
    expect((await source.listSearchableQuestions()).length).toBeGreaterThan(50);
    await source.listSearchableQuestions();
    expect((await source.listSitemapContent()).passages.length).toBeGreaterThan(50);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives up on a hanging database after 3 seconds, or 10 in a build", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    await databaseContentSource.listQuestions();
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    await databaseContentSource.listQuestions();
    expect(timeout.mock.calls).toEqual([[3_000], [10_000]]);
  });

  it("fails a build instead, so old content isn't published", async () => {
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    fetchMock.mockRejectedValue(new Error("down"));
    const source = await freshSource();
    await expect(source.listSearchableQuestions()).rejects.toThrow("down");
  });
});

describe("database publishers", () => {
  it("reads the publisher table with the public key and validates each one", async () => {
    const publishers = readPublishers();
    fetchMock.mockResolvedValueOnce(Response.json(publishers.map((data) => ({ data }))));
    expect(await listDatabasePublishers()).toEqual(publishers);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("https://db.example/rest/v1/publisher?select=data&order=name");
    expect(init?.headers).toEqual({ apikey: "public-key" });
  });

  it("fails rather than turn every source away", async () => {
    fetchMock.mockResolvedValueOnce(Response.json([]));
    await expect(listDatabasePublishers()).rejects.toThrow("no publishers");
    fetchMock.mockResolvedValueOnce(new Response("no", { status: 404 }));
    await expect(listDatabasePublishers()).rejects.toThrow("404");
  });
});
