import { fetch } from "undici";

import { resolveBookContext } from "./catalog";
import type { ChapterDraft } from "../types";
import { logger } from "../utils/logger";

export interface GutenbergDownloadOptions {
  textUrlOverride?: string;
}

export interface GutenbergDownloadResult {
  rawText: string;
  normalizedText: string;
  chapters: ChapterDraft[];
}

export async function downloadGutenbergBook(
  alias: string,
  options: GutenbergDownloadOptions = {}
): Promise<GutenbergDownloadResult> {
  const context = resolveBookContext(alias);
  const baseUrl = `https://www.gutenberg.org/cache/epub/${context.gutenbergId}`;
  const fileName = context.gutenbergFile ?? `pg${context.gutenbergId}.txt`;
  const url = options.textUrlOverride ?? `${baseUrl}/${fileName}`;
  logger.info(`Downloading Gutenberg text`, { url });
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok) {
    throw new Error(`Failed to download Gutenberg text from ${url} (${response.status})`);
  }
  const rawText = await response.text();
  const normalizedText = normalizeGutenbergPayload(rawText);
  const chapters = draftChapters(normalizedText);
  logger.info(`Fetched ${normalizedText.length.toLocaleString()} characters from Gutenberg`);
  return {
    rawText,
    normalizedText,
    chapters,
  };
}

function normalizeGutenbergPayload(source: string): string {
  const trimmed = stripHeaderAndFooter(source);
  return collapseWhitespace(trimmed);
}

function stripHeaderAndFooter(input: string): string {
  const startToken = "*** START OF";
  const endToken = "*** END OF";
  let startIndex = input.indexOf(startToken);
  if (startIndex !== -1) {
    const startMarkerEnd = input.indexOf("***", startIndex + startToken.length);
    if (startMarkerEnd !== -1) {
      input = input.substring(startMarkerEnd + 3);
    }
  }
  let endIndex = input.indexOf(endToken);
  if (endIndex !== -1) {
    input = input.substring(0, endIndex);
  }
  return input.trim();
}

function collapseWhitespace(input: string): string {
  return input
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function draftChapters(text: string): ChapterDraft[] {
  const headings = text.split(/\n\s*CHAPTER\s+/i);
  if (headings.length <= 1) {
    return [
      {
        title: null,
        position: 1,
        paragraphs: text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean),
      },
    ];
  }
  const chapters: ChapterDraft[] = [];
  headings.forEach((chunk, index) => {
    if (index === 0) {
      return;
    }
    const body = chunk.trim();
    if (!body) {
      return;
    }
    const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    chapters.push({
      title: extractChapterTitle(body, index),
      position: index,
      paragraphs,
    });
  });
  return chapters;
}

function extractChapterTitle(body: string, index: number): string {
  const firstLine = body.split(/\n/)[0]?.trim() ?? `Chapter ${index}`;
  return firstLine.length > 60 ? `Chapter ${index}` : firstLine;
}
