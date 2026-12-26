-- ============================================================================
-- Bloom Buds Academy — Supabase migration 0005: administrator enquiry entry
-- Applies to: Supabase PostgreSQL (run as `postgres` in the SQL Editor).
-- Purpose:   Let allowlisted administrators record enquiries received before
--            the website launched (or offline), with server-side validation,
--            provenance marking and the same REG-#### reference machinery.
-- Layers:    * enquiries.created_via column ('website' | 'admin') with an
--              immutability guard, so records stay clearly distinguished.
--            * admin_create_enquiry(payload) RPC — SECURITY DEFINER with an
--              internal is_admin() gate; the ONLY admin write path needed.
-- Idempotent: ADD COLUMN IF NOT EXISTS / OR REPLACE / convergent grants.
-- Untouched: migrations 0001–0004, all existing rows (REG-0001 preserved —
--            it simply reads created_via = 'website' via the column default).
-- ============================================================================

-- ─── Provenance column ──────────────────────────────────────────────────────
ALTER TABLE public.enquiries
    ADD COLUMN IF NOT EXISTS created_via text NOT NULL DEFAULT 'website'
        CHECK (created_via IN ('website', 'admin'));

-- ─── created_via immutability guard ────────────────────────────────────────
-- Mirrors the reference guard: server-assigned once at insert, never edited.
CREATE OR REPLACE FUNCTION public.guard_enquiries_created_via()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND NEW.created_via IS DISTINCT FROM OLD.created_via THEN
        RAISE EXCEPTION 'enquiries.created_via is immutable';
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_enquiries_created_via() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enquiries_guard_created_via ON public.enquiries;
CREATE TRIGGER enquiries_guard_created_via
    BEFORE UPDATE ON public.enquiries
    FOR EACH ROW EXECUTE FUNCTION public.guard_enquiries_created_via();

-- ─── Administrator-only creation RPC ─────────────────────────────────────────
-- SECURITY DEFINER (owner postgres) with pinned search_path and fully
-- qualified references. The FIRST statement gates on the database-backed
-- admin allowlist, so a grant to `authenticated` can never let an ordinary
-- logged-in user create enquiries. Validation mirrors submit_enquiry()
-- message-for-message; the insert sets created_via = 'admin' and lets the
-- existing 0001 guard trigger assign the unique REG-#### reference. Returns
-- only that reference.
CREATE OR REPLACE FUNCTION public.admin_create_enquiry(payload jsonb)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
    v_parent_name        text;
    v_email              text;
    v_whatsapp_number    text;
    v_student_name       text;
    v_child_age          int;
    v_child_grade        text;
    v_country            text;
    v_subject            text;
    v_curriculum         text;
    v_support_goals      text;
    v_preferred_schedule text;
    v_reference          text;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Administrator access only.';
    END IF;

    v_parent_name := btrim(coalesce(payload->>'parent_name', ''));
    IF v_parent_name = '' THEN
        RAISE EXCEPTION 'Please enter the parent or guardian full name.';
    END IF;

    v_email := btrim(coalesce(payload->>'email', ''));
    IF v_email = '' THEN
        RAISE EXCEPTION 'Please enter your email address.';
    END IF;
    IF v_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
        RAISE EXCEPTION 'Please enter a valid email address.';
    END IF;

    v_whatsapp_number := btrim(coalesce(payload->>'whatsapp_number', ''));
    IF v_whatsapp_number = '' THEN
        RAISE EXCEPTION 'Please enter your WhatsApp number including the country code.';
    END IF;
    IF v_whatsapp_number !~ '^\+?[0-9][0-9 ()-]{6,28}$' THEN
        RAISE EXCEPTION 'Enter a valid WhatsApp number including the country code, e.g. +234 706 219 1221.';
    END IF;

    v_student_name := btrim(coalesce(payload->>'student_name', ''));
    IF v_student_name = '' THEN
        RAISE EXCEPTION 'Please enter the student''s full name.';
    END IF;

    v_child_age := CASE
        WHEN payload->>'child_age' ~ '^\s*[0-9]+\s*$'
            THEN (payload->>'child_age')::int
        ELSE NULL
    END;
    IF v_child_age IS NULL OR v_child_age < 2 OR v_child_age > 20 THEN
        RAISE EXCEPTION 'Child''s age must be between 2 and 20.';
    END IF;

    v_child_grade := btrim(coalesce(payload->>'child_grade', ''));
    IF v_child_grade = '' THEN
        RAISE EXCEPTION 'Please enter the child''s current grade or year group.';
    END IF;

    v_country := btrim(coalesce(payload->>'country', ''));
    IF v_country = '' THEN
        RAISE EXCEPTION 'Please enter your country of residence.';
    END IF;

    v_subject := btrim(coalesce(payload->>'subject', ''));
    IF v_subject = '' THEN
        RAISE EXCEPTION 'Please tell us the subject or learning area you need.';
    END IF;

    v_support_goals := coalesce(payload->>'support_goals', '');
    IF length(btrim(v_support_goals)) < 10 THEN
        RAISE EXCEPTION 'Please describe the support you are looking for (at least a short sentence).';
    END IF;

    v_curriculum         := btrim(coalesce(payload->>'curriculum', ''));
    v_preferred_schedule := btrim(coalesce(payload->>'preferred_schedule', ''));

    INSERT INTO public.enquiries (
        parent_name, email, whatsapp_number,
        student_name, child_age, child_grade, country,
        subject, curriculum, support_goals, preferred_schedule,
        created_via
    ) VALUES (
        v_parent_name, v_email, v_whatsapp_number,
        v_student_name, v_child_age, v_child_grade, v_country,
        v_subject, v_curriculum, v_support_goals, v_preferred_schedule,
        'admin'
    )
    RETURNING reference INTO v_reference;

    RETURN v_reference;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_create_enquiry(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_create_enquiry(jsonb) TO authenticated;
