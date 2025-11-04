import type { ContentClient } from "@otty/api-client";
import { downloadGutenbergBook } from "../modules/gutenberg";
import { fetchLibriVoxAudio } from "../modules/librivox";
import { resolveBookContext } from "../modules/catalog";
import type { ChapterDraft } from "../types";
import { getSupabaseClientOrThrow } from "../utils/env";
import { logger } from "../utils/logger";

export interface IngestCommandOptions {
  book: string;
  dryRun?: boolean;
  textSource?: string;
  audioSource?: string;
  skipAudio?: boolean;
}

export async function runIngestCommand(options: IngestCommandOptions): Promise<void> {
  const context = resolveBookContext(options.book);
  logger.info(`Starting ingest for ${context.title}`);

  const gutenberg = await downloadGutenbergBook(context.slug, {
    textUrlOverride: options.textSource,
  });

  let audioTracksCount = 0;
  if (!options.skipAudio) {
    const audio = await fetchLibriVoxAudio(context.slug, options.audioSource);
    audioTracksCount = audio.audio.length;
  }

  logger.info(`Prepared drafts`, {
    chapters: gutenberg.chapters.length,
    audioTracks: audioTracksCount,
    dryRun: Boolean(options.dryRun),
  });

  if (options.dryRun) {
    logger.info(`Dry run complete. No data persisted.`);
    return;
  }

  const supabase = getSupabaseClientOrThrow();
  await upsertBookStructure(supabase, context.slug, gutenberg.chapters);
  logger.info(`Persisted skeleton data to Supabase for ${context.slug}`);
}

async function upsertBookStructure(
  client: ContentClient,
  slug: string,
  chapters: ChapterDraft[]
) {
  const context = resolveBookContext(slug);
  const schemaClient = client.schema("content");
  const { data: bookRows, error: bookError } = await schemaClient
    .from("books")
    .upsert(
      {
        title: context.title,
        author: context.author,
        description: null,
        language: "en",
        source_url: `https://www.gutenberg.org/ebooks/${context.gutenbergId}`,
        cover_image_url: null,
      },
      { onConflict: "slug" }
    )
    .select();
  if (bookError) {
    throw bookError;
  }
  const book = bookRows?.[0];
  if (!book) {
    throw new Error("Failed to upsert book metadata");
  }

  if (chapters.length === 0) {
    logger.warn("No chapter drafts generated; skipping chapter insert");
    return;
  }

  const chapterPayload = chapters.map((chapter) => ({
    book_id: book.id,
    position: chapter.position,
    title: chapter.title,
    summary: chapter.paragraphs[0]?.slice(0, 240) ?? null,
  }));

  const { error: chapterError } = await schemaClient
    .from("chapters")
    .upsert(chapterPayload, { onConflict: "book_id,position" });

  if (chapterError) {
    throw chapterError;
  }
}
