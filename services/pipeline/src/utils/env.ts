import { createServiceClient, type ContentClient } from "@otty/api-client";

export interface SupabaseEnv {
  url: string;
  serviceKey: string;
}

export function readSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return null;
  }
  return { url, serviceKey };
}

export function getSupabaseClientOrThrow(): ContentClient {
  const config = readSupabaseEnv();
  if (!config) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set for ingest operations");
  }
  return createServiceClient(config);
}
