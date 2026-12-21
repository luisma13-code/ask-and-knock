import "server-only";
import { type Publisher, publisherSchema } from "@/content/schema";
import { content } from "@/server/content/source";
import { changedList, problemsForLiveContent } from "./publisher-changes";
import type { UserClient } from "./supabase";

export type PublisherRow = { publisher: Publisher; updated_at: string };

/** The list as the database holds it now, not the copy pages are built from. */
export async function listPublisherRows(client: UserClient): Promise<PublisherRow[]> {
  const { data, error } = await client.from("publisher").select("data, updated_at").order("name");
  if (error) throw new Error(`Couldn't read the publishers: ${error.message}`);
  return (data as { data: unknown; updated_at: string }[]).map((r) => ({
    publisher: publisherSchema.parse(r.data),
    updated_at: r.updated_at,
  }));
}

/**
 * Adds a publisher (when `original` is null), or changes or removes (when `next` is null)
 * the one called `original`. Refused when the live site would break, or when the
 * row changed since the owner opened the page. Returns what stopped it.
 */
export async function changePublisher(
  client: UserClient,
  original: string | null,
  version: string,
  next: Publisher | null,
): Promise<string[]> {
  const rows = await listPublisherRows(client);
  const { list, problem } = changedList(
    rows.map((r) => r.publisher),
    original,
    next,
  );
  if (problem) return [problem];
  if (
    original !== null &&
    rows.find((r) => r.publisher.name === original)?.updated_at !== version
  ) {
    return ["It changed since you opened this page. Reload and try again."];
  }

  const [questions, evidence] = await Promise.all([
    content.listQuestions(),
    content.listEvidence(),
  ]);
  const broken = problemsForLiveContent(list, { questions, evidence });
  if (broken.length > 0) {
    return ["These live answers or finds depend on it, so nothing was changed:", ...broken];
  }

  const table = client.from("publisher");
  // `updated_at` must still be what the owner saw, so two tabs can't overwrite each other.
  const { data, error } =
    original === null
      ? await table.insert({ name: next!.name, data: next }).select("name")
      : next === null
        ? await table.delete().eq("name", original).eq("updated_at", version).select("name")
        : await table
            .update({ name: next.name, data: next })
            .eq("name", original)
            .eq("updated_at", version)
            .select("name");
  if (error) {
    return [error.code === "23505" ? `"${next?.name}" is already on the list.` : error.message];
  }
  if (data.length !== 1) return ["It changed since you opened this page. Reload and try again."];
  return [];
}
