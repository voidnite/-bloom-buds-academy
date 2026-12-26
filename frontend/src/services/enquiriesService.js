/**
 * enquiriesService — administrator-side enquiry operations.
 *
 * Every call runs with the signed-in admin's JWT under the RLS policies of
 * migration 0002 (manual creation additionally passes through the
 * allowlist-gated admin_create_enquiry function of migration 0005), so a
 * non-admin session receives empty results or a rejection — never data.
 * The public website submission path remains services/enquiries.js and is
 * untouched by this module.
 */

import { requireSupabase } from './supabaseClient';

/** Server-side sanitisation keeps PostgREST filter strings safe to build. */
function sanitiseTerm(raw) {
  return String(raw || '')
    .replace(/[^\p{L}\p{N}\s.'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * adminCreateEnquiry — record an administrator-entered enquiry.
 * @param {object} payload the eleven enquiry fields
 * @returns {Promise<{reference: string}>}
 */
export async function adminCreateEnquiry(payload) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.rpc('admin_create_enquiry', { payload });
  if (error) throw new Error(error.message || 'The enquiry could not be saved.');
  if (!data) throw new Error('The enquiry could not be saved — no reference was returned.');
  return { reference: String(data) };
}

/**
 * updateEnquiry — edit enquiry information or status for one record.
 * Sends ONLY the provided fields: reference, submitted_at and created_via are
 * never included by callers, so the server preserves them (the reference and
 * provenance are additionally trigger-enforced as immutable).
 * @param {number|string} id
 * @param {object} patch subset of enquiry columns (e.g. { status } or field edits)
 */
export async function updateEnquiry(id, patch) {
  const supabase = requireSupabase();
  const { error } = await supabase.from('enquiries').update(patch).eq('id', id);
  if (error) throw new Error(error.message || 'The enquiry could not be updated.');
}

/**
 * fetchEnquiries — paginated admin listing with search and status filter.
 * @returns {Promise<{rows: object[], count: number}>}
 */
export async function fetchEnquiries({ page = 0, pageSize = 10, status = '', search = '' } = {}) {
  const supabase = requireSupabase();

  let query = supabase
    .from('enquiries')
    .select('*', { count: 'exact' })
    .order('submitted_at', { ascending: false });

  if (status) query = query.eq('status', status);

  const term = sanitiseTerm(search);
  if (term) {
    const pattern = `%${term.replace(/[%_,()]/g, ' ')}%`;
    query = query.or(
      `parent_name.ilike.${pattern},student_name.ilike.${pattern},reference.ilike.${pattern}`
    );
  }

  const { data, error, count } = await query.range(
    page * pageSize,
    page * pageSize + pageSize - 1
  );
  if (error) throw new Error(error.message || 'Enquiries could not be loaded.');

  const rows = Array.isArray(data) ? data : [];
  return { rows, count: typeof count === 'number' ? count : rows.length };
}

/**
 * fetchEnquiryStats — head counts for the dashboard overview cards.
 * @returns {Promise<{total:number,new:number,reviewed:number,contacted:number,enrolled:number,closed:number}>}
 */
export async function fetchEnquiryStats() {
  const supabase = requireSupabase();
  const statuses = ['new', 'reviewed', 'contacted', 'enrolled', 'closed'];
  const results = await Promise.all([
    supabase.from('enquiries').select('id', { head: true, count: 'exact' }),
    ...statuses.map((s) => supabase.from('enquiries').select('id', { head: true, count: 'exact' }).eq('status', s)),
  ]);
  if (results.some((r) => r.error)) {
    const firstError = results.find((r) => r.error);
    throw new Error(firstError.error.message || 'Statistics could not be loaded.');
  }
  const stats = { total: results[0].count ?? 0 };
  statuses.forEach((s, i) => { stats[s] = results[i + 1].count ?? 0; });
  return stats;
}
