/**
 * enquiries — public enquiry submission backed by Supabase.
 *
 * Anonymous visitors submit through the `submit_enquiry` Postgres RPC
 * (migration 0003). The function validates the payload server-side,
 * assigns a REG-#### reference, and returns it. Visitors cannot read
 * or modify any existing enquiry through this path.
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
