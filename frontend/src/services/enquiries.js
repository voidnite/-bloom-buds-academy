/**
 * enquiries — enquiry persistence backed by Supabase.
 *
 * Public submissions go through the `submit_enquiry` Postgres function
 * (supabase/migrations/0003_submit_enquiry_rpc.sql). The RPC enforces
 * server-side validation, assigns the REG-#### registration reference and
 * returns it — anonymous visitors can neither forge references nor read any
 * existing enquiry. All list/detail/update operations are admin-dashboard
 * concerns handled under RLS by src/admin/*.
 *
 * submitEnquiry resolves with { reference } only when Supabase confirms the
 * insert; every failure path rejects, so the UI never shows a false success.
 */

import { requireSupabase } from './supabaseClient';

/**
 * submitEnquiry — persist a validated enquiry payload.
 * @param {object} payload enquiry fields as assembled by RegistrationPage
 * @returns {Promise<{reference: string}>} saved enquiry reference (REG-####)
 */
export async function submitEnquiry(payload) {
  const supabase = requireSupabase();

  const { data, error } = await supabase.rpc('submit_enquiry', {
    payload,
  });

  if (error) {
    // PostgREST surfaces RAISE EXCEPTION messages in error.message — these
    // are the server-side validation strings; rethrow for the form to show.
    throw new Error(error.message || 'The enquiry could not be saved.');
  }

  if (!data) {
    throw new Error('The enquiry could not be saved — no reference was returned.');
  }

  return { reference: String(data) };
}
