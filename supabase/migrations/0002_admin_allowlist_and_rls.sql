-- ============================================================================
-- Bloom Buds Academy — Supabase migration 0002: admin allowlist + RLS
-- Applies to: Supabase PostgreSQL (run as `postgres`).
-- Purpose:   Lock the enquiries table behind Row Level Security and gate all
--            read/update/delete access to a database-backed administrator
--            allowlist. Anonymous visitors can do NOTHING except call the
--            vetted public submit RPC (migration 0003).
-- Security notes:
--   * Administrator privilege is NOT stored in editable user metadata.
--     It lives in public.admin_users, writable only by the service role
--     (SQL Editor / dashboard), never exposed through Auth APIs.
--   * is_admin() is SECURITY DEFINER with a pinned search_path (pg_catalog)
--     and fully qualified table references to prevent search-path hijacking.
-- ============================================================================

-- ─── Administrator allowlist ─────────────────────────────────────────────────
-- One row per authorised administrator, linked to their Supabase Auth user.
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id    uuid        PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    email      text        NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);

-- ─── Row Level Security: enable everywhere ──────────────────────────────────
ALTER TABLE public.enquiries   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- ─── admin_users: deny all API access (service role still bypasses RLS) ─────
-- No policies exist for anon/authenticated on admin_users, so PostgREST can
-- neither list nor mutate the allowlist. Hardening grants on top of that:
REVOKE ALL ON public.admin_users FROM anon, authenticated;

-- ─── enquiries: strip anon of every direct privilege ────────────────────────
-- The public path is exclusively the submit_enquiry RPC (migration 0003),
-- which returns only the generated reference.
REVOKE ALL ON public.enquiries FROM anon;

-- Authenticated clients keep table privileges; every row-level operation is
-- gated by the admin allowlist policies below (non-admin logins see nothing).
GRANT SELECT, INSERT, UPDATE, DELETE ON public.enquiries TO authenticated;

-- Reference sequence: client roles need NOTHING here. Reference generation
-- happens only inside the SECURITY DEFINER guard trigger (owner `postgres`),
-- and the public submission RPC likewise inserts as `postgres`, so neither
-- anon nor authenticated requires USAGE/SELECT to make inserts succeed.
-- Both client roles are revoked outright. The service role keeps the
-- privileges genuinely needed for maintenance: SELECT (inspect), and UPDATE —
-- required by setval() inside the resync helper after legacy data imports.
GRANT USAGE, SELECT, UPDATE ON SEQUENCE public.enquiries_reference_seq TO service_role;
REVOKE ALL ON SEQUENCE public.enquiries_reference_seq FROM anon, authenticated;

-- ─── is_admin(): allowlist lookup used by every enquiry policy ───────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_users AS au
        WHERE au.user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ─── Enquiry policies: administrators only ──────────────────────────────────
DROP POLICY IF EXISTS enquiries_admin_select ON public.enquiries;
CREATE POLICY enquiries_admin_select
    ON public.enquiries FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS enquiries_admin_insert ON public.enquiries;
CREATE POLICY enquiries_admin_insert
    ON public.enquiries FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS enquiries_admin_update ON public.enquiries;
CREATE POLICY enquiries_admin_update
    ON public.enquiries FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS enquiries_admin_delete ON public.enquiries;
CREATE POLICY enquiries_admin_delete
    ON public.enquiries FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- Intentionally NO policies for the anon role: anonymous API keys cannot
-- read, list, update or delete enquiries through PostgREST under any path.
