import type { Database } from "@otty/api-client";

export type BookRow = Database["content"]["Tables"]["books"]["Row"];
export type ChapterRow = Database["content"]["Tables"]["chapters"]["Row"];
export type SegmentRow = Database["content"]["Tables"]["segments"]["Row"];

export interface ChapterDraft {
  title: string | null;
  position: number;
  paragraphs: string[];
}

export interface SegmentDraft {
  chapterPosition: number;
  position: number;
  text: string;
  startMs?: number;
  endMs?: number;
}

export interface AudioAssetDraft {
  sourceUrl: string;
  durationMs?: number;
  narrator?: string;
}

export interface BookIngestContext {
  slug: string;
  gutenbergId: number;
  libriVoxId: number;
  title: string;
  author: string;
}
