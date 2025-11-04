export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AudioOrigin = "local" | "supabase" | "mux";

export interface Database {
  content: {
    Tables: {
      assets_audio: {
        Row: {
          codec: string | null;
          created_at: string;
          duration_ms: number | null;
          id: string;
          loudness_lufs: number | null;
          mux_asset_id: string | null;
          mux_playback_id: string | null;
          mux_stream_status: string | null;
          origin: AudioOrigin;
          storage_path: string | null;
          updated_at: string;
          waveform: Json | null;
        };
        Insert: {
          codec?: string | null;
          created_at?: string;
          duration_ms?: number | null;
          id?: string;
          loudness_lufs?: number | null;
          mux_asset_id?: string | null;
          mux_playback_id?: string | null;
          mux_stream_status?: string | null;
          origin?: AudioOrigin;
          storage_path?: string | null;
          updated_at?: string;
          waveform?: Json | null;
        };
        Update: {
          codec?: string | null;
          created_at?: string;
          duration_ms?: number | null;
          id?: string;
          loudness_lufs?: number | null;
          mux_asset_id?: string | null;
          mux_playback_id?: string | null;
          mux_stream_status?: string | null;
          origin?: AudioOrigin;
          storage_path?: string | null;
          updated_at?: string;
          waveform?: Json | null;
        };
        Relationships: [];
      };
      assets_text: {
        Row: {
          created_at: string;
          id: string;
          kind: string;
          payload: Json;
          segment_id: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          kind: string;
          payload: Json;
          segment_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          kind?: string;
          payload?: Json;
          segment_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "assets_text_segment_id_fkey";
            columns: ["segment_id"];
            referencedRelation: "segments";
            referencedColumns: ["id"];
          }
        ];
      };
      books: {
        Row: {
          author: string;
          cover_image_url: string | null;
          created_at: string;
          description: string | null;
          id: string;
          language: string | null;
          slug: string;
          source_url: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          author: string;
          cover_image_url?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          language?: string | null;
          source_url?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          author?: string;
          cover_image_url?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          language?: string | null;
          source_url?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      captions: {
        Row: {
          confidence: number | null;
          created_at: string;
          end_ms: number;
          id: number;
          segment_id: string;
          start_ms: number;
          token: string;
          word_index: number;
        };
        Insert: {
          confidence?: number | null;
          created_at?: string;
          end_ms: number;
          segment_id: string;
          start_ms: number;
          token: string;
          word_index: number;
        };
        Update: {
          confidence?: number | null;
          created_at?: string;
          end_ms?: number;
          segment_id?: string;
          start_ms?: number;
          token?: string;
          word_index?: number;
        };
        Relationships: [
          {
            foreignKeyName: "captions_segment_id_fkey";
            columns: ["segment_id"];
            referencedRelation: "segments";
            referencedColumns: ["id"];
          }
        ];
      };
      chapters: {
        Row: {
          book_id: string;
          created_at: string;
          id: string;
          position: number;
          summary: string | null;
          title: string | null;
          updated_at: string;
        };
        Insert: {
          book_id: string;
          created_at?: string;
          id?: string;
          position: number;
          summary?: string | null;
          title?: string | null;
          updated_at?: string;
        };
        Update: {
          book_id?: string;
          created_at?: string;
          id?: string;
          position?: number;
          summary?: string | null;
          title?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chapters_book_id_fkey";
            columns: ["book_id"];
            referencedRelation: "books";
            referencedColumns: ["id"];
          }
        ];
      };
      segments: {
        Row: {
          audio_asset_id: string | null;
          chapter_id: string;
          created_at: string;
          duration_ms: number;
          end_ms: number;
          id: string;
          position: number;
          start_ms: number;
          summary: string | null;
          text: string;
          updated_at: string;
          word_count: number | null;
        };
        Insert: {
          audio_asset_id?: string | null;
          chapter_id: string;
          created_at?: string;
          end_ms: number;
          id?: string;
          position: number;
          start_ms: number;
          summary?: string | null;
          text: string;
          updated_at?: string;
          word_count?: number | null;
        };
        Update: {
          audio_asset_id?: string | null;
          chapter_id?: string;
          created_at?: string;
          end_ms?: number;
          id?: string;
          position?: number;
          start_ms?: number;
          summary?: string | null;
          text?: string;
          updated_at?: string;
          word_count?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "segments_audio_asset_id_fkey";
            columns: ["audio_asset_id"];
            referencedRelation: "assets_audio";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "segments_chapter_id_fkey";
            columns: ["chapter_id"];
            referencedRelation: "chapters";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {};
    Functions: {};
    Enums: {
      enum_audio_origin: AudioOrigin;
    };
    CompositeTypes: {};
  };
}
