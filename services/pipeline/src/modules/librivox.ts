import { fetch } from "undici";

import { resolveBookContext } from "./catalog";
import type { AudioAssetDraft } from "../types";
import { logger } from "../utils/logger";

interface LibriVoxApiResponse {
  books: Array<{
    title: string;
    authors: Array<{ first_name: string; last_name: string }>;
    sections?: Array<{
      id: number;
      title: string;
      listen_url: string;
      playtime: number;
    }>;
  }>;
}

export interface LibriVoxFetchResult {
  audio: AudioAssetDraft[];
}

export async function fetchLibriVoxAudio(alias: string, overrideUrl?: string): Promise<LibriVoxFetchResult> {
  const context = resolveBookContext(alias);
  const url = overrideUrl
    ? new URL(overrideUrl)
    : new URL("https://librivox.org/api/feed/audiobooks");
  if (!overrideUrl) {
    url.searchParams.set("id", String(context.libriVoxId));
    url.searchParams.set("format", "json");
    url.searchParams.set("extended", "1");
  }
  logger.info(`Requesting LibriVox metadata`, { url: url.toString() });
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) {
    throw new Error(`Failed to fetch LibriVox metadata (${response.status})`);
  }
  const payload = (await response.json()) as LibriVoxApiResponse;
  const [book] = payload.books ?? [];
  if (!book?.sections) {
    logger.warn(`LibriVox response did not include sections`, payload);
    return { audio: [] };
  }
  const audio: AudioAssetDraft[] = book.sections.map((section) => ({
    sourceUrl: section.listen_url,
    durationMs: section.playtime * 1000,
    narrator: book.authors?.map((a) => `${a.first_name} ${a.last_name}`.trim()).join(", ") ?? undefined,
  }));
  logger.info(`Fetched ${audio.length} LibriVox sections`);
  return { audio };
}
