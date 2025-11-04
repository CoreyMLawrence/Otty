import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./generated/database.types";

export type { Database };
export type ContentClient = SupabaseClient<Database, "content">;

export interface SupabaseServiceConfig {
  url: string;
  serviceKey: string;
}

export interface SupabaseAnonConfig {
  url: string;
  anonKey: string;
}

/**
 * Create a non-persisted Supabase service client for backend tasks like ingest.
 */
export function createServiceClient({ url, serviceKey }: SupabaseServiceConfig): ContentClient {
  return createClient<Database, "content">(url, serviceKey, {
    auth: { persistSession: false },
  });
}

/**
 * Create an anonymous client for browser contexts.
 */
export function createAnonClient({ url, anonKey }: SupabaseAnonConfig): ContentClient {
  return createClient<Database, "content">(url, anonKey, {
    auth: { persistSession: true },
  });
}

export type TableName = keyof Database["content"]["Tables"];

export type TableRow<TName extends TableName> = Database["content"]["Tables"][TName]["Row"];
export type TableInsert<TName extends TableName> = Database["content"]["Tables"][TName]["Insert"];
export type TableUpdate<TName extends TableName> = Database["content"]["Tables"][TName]["Update"];
