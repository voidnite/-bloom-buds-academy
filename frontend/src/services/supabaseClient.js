/**
 * supabaseClient.js — single, reusable Supabase browser client.
 *
 * Credentials come exclusively from Vite environment variables:
 *   VITE_SUPABASE_URL      — project URL (https://<ref>.supabase.co)
 *   VITE_SUPABASE_ANON_KEY — PUBLISHABLE anon key (safe in the browser;
 *                            all data access is gated by RLS policies).
 *
 * The service-role / secret key must NEVER appear in frontend code or env
 * files consumed by the frontend build.
 *
 * `client` is null when the variables are missing (e.g. a fresh clone
 * without .env, or a preview build without them configured). Service
 * modules call `requireSupabase()` which throws a descriptive error so the
 * UI can surface a truthful failure message instead of a silent false
 * success.
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const client = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        // Persist the admin session across reloads (localStorage-backed).
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Assert that the Supabase client is available; throws a friendly, truthful
 * error otherwise. Every Supabase-backed service starts with this call.
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export function requireSupabase() {
  if (!client) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the environment and rebuild.'
    );
  }
  return client;
}

export default client;
