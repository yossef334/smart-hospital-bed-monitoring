import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase configuration.
 * Reads Vite environment variables when present, falling back to the project's
 * public publishable Supabase credentials for browser client connectivity.
 */
export const SUPABASE_CONFIG = {
  url:
    (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
    'https://eomdgksglzrnkjypvxyh.supabase.co',
  anonKey:
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
    'sb_publishable_3d-BIOJ0JQagjOCczTUYTg_-6O4vlGS',
};

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  if (!SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) {
    return false;
  }
  try {
    const parsed = new URL(SUPABASE_CONFIG.url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedClient;
}
