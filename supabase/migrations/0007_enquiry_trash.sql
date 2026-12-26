-- ============================================================================
-- Bloom Buds Academy — Supabase migration 0007: enquiry soft-deletion (Trash)
-- Applies to: Supabase PostgreSQL (run as `postgres` in the SQL Editor).
-- Purpose:   Adds soft-deletion to enquiries so records can be moved to Trash
--            and restored, with permanent deletion as a deliberate second step.
--            All existing data is preserved; no existing RLS policy is changed.
-- Strategy:  A nullable `deleted_at` column distinguishes active from trashed
--            rows. The existing admin-only RLS policies from migration 0002
--            already gate every write to allowlisted administrators, so no new
--            policies are required — the two new RPCs (trash/restore) carry
--            their own allowlist gate for defence-in-depth.
--            Public visitors continue to have zero access: the anon role still
--            holds no direct privileges on `enquiries`.
-- Idempotent: ADD COLUMN IF NOT EXISTS / OR REPLACE / convergent grants.
-- Untouched:  migrations 0001–0006 and all existing enquiry rows (all existing
--             rows get deleted_at = NULL via the column default, meaning active).
-- ============================================================================

-- ─── Soft-deletion column ───────────────────────────────────────────────────
ALTER TABLE public.enquiries
    ADD COLUMN IF NOT EXISTS deleted_at timestamptz DEFAULT NULL;

CREATE INDEX IF NOT EXISTS enquiries_deleted_at_idx
    ON public.enquiries (deleted_at)
    WHERE deleted_at IS NOT NULL;

-- ─── trash_enquiry(id) ───────────────────────────────────────────────────────
-- Moves a single enquiry to Trash by stamping deleted_at = now().
-- Preserves reference, submitted_at, created_via and all other fields.
-- SECURITY DEFINER with internal is_admin() gate: only the allowlisted admin
-- can reach the UPDATE even if the caller holds the authenticated role.
CREATE OR REPLACE FUNCTION public.trash_enquiry(p_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Administrator access only.';
    END IF;
    UPDATE public.enquiries
    SET deleted_at = now()
    WHERE id = p_id
      AND deleted_at IS NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.trash_enquiry(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.trash_enquiry(bigint) TO authenticated;

-- ─── restore_enquiry(id) ─────────────────────────────────────────────────────
-- Restores a trashed enquiry by clearing deleted_at.
CREATE OR REPLACE FUNCTION public.restore_enquiry(p_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Administrator access only.';
    END IF;
    UPDATE public.enquiries
    SET deleted_at = NULL
    WHERE id = p_id
      AND deleted_at IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.restore_enquiry(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.restore_enquiry(bigint) TO authenticated;

-- Note: permanent deletion uses a plain DELETE through the existing admin-only
-- table policies from migration 0002 (authenticated + is_admin() USING clause).
-- No additional function is required — the frontend sends a DELETE via the
-- Supabase client under the allowlisted admin's JWT, which the existing policy
-- already authorises and the anon role cannot reach.
