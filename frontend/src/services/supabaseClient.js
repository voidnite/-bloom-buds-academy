/**
 * supabaseClient.js — single, reusable Supabase browser client.
 *
 * Credentials come exclusively from Vite environment variables:
 *   VITE_SUPABASE_URL      — project URL (https://<ref>.supabase.co)
 *   VITE_SUPABASE_ANON_KEY — publishable key (safe in the browser; all data
 *                            access is gated by RLS policies). Supabase
 *                            projects created from 2026 onwards use the
 *                            sb_publishable_... format; older projects use a
 *                            long JWT starting with eyJ. Both work here.
 *
 * The service-role / secret key must NEVER appear in frontend code or env
 * files consumed by the frontend build.
 *
 * `client` is null when the variables are missing (e.g. a fresh clone
 * without .env, or a Vercel deployment without the env vars configured in
 * Project Settings → Environment Variables). Service modules call
 * `requireSupabase()` which throws a descriptive error so the UI can surface
 * a truthful failure message instead of a silent false success.
 *
 * DEPLOYMENT CHECKLIST — set these in Vercel Project Settings → Environment
 * Variables for Production (and Preview if needed):
 *   VITE_SUPABASE_URL
 *   VITE_SUPABASE_ANON_KEY
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = String(import.meta.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Surface missing credentials immediately in the browser console so the
// symptom (form submission failing) is instantly traceable to its cause.
// This runs once at module load — harmless in production when the vars exist.
if (!isSupabaseConfigured) {
  console.error(
    '[Bloom Buds Academy] Supabase is not configured.\n' +
    'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in:\n' +
    '  • frontend/.env (local development)\n' +
    '  • Vercel Project Settings → Environment Variables (production)\n' +
    'Without these, all form submissions and admin operations will fail.'
  );
}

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
 * Assert that the Supabase client is available; throws a descriptive error
 * otherwise. Every Supabase-backed service starts with this call.
 * @returns {import('@supabase/supabase-js').SupabaseClient}
 */
export function requireSupabase() {
  if (!client) {
    throw new Error(
      'Supabase credentials are not configured. ' +
      'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to ' +
      'Vercel Project Settings → Environment Variables, then redeploy.'
    );
  }
  return client;
}

export default client;
