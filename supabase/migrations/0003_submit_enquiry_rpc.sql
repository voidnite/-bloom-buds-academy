-- ============================================================================
-- Bloom Buds Academy — Supabase migration 0003: public submit_enquiry RPC
-- Applies to: Supabase PostgreSQL (run as `postgres`).
-- Purpose:   The ONLY anonymous-write path in the system. Replaces the Django
--            DRF EnquiryViewSet create action, including server-side field
--            validation with the same messages the Django serializer produced.
--
-- Why an RPC instead of a plain table INSERT policy:
--   * Returning the generated reference to the caller requires a SELECT
--     policy for anon, which would expose reference strings to scrapers.
--     The RPC returns ONLY the reference of the row it just inserted.
--   * The function ignores any caller-supplied id, reference, status or
--     submitted_at — clients cannot forge those values.
--
-- Security: SECURITY DEFINER (owner postgres bypasses RLS), pinned
-- search_path = pg_catalog, all table references fully qualified.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.submit_enquiry(payload jsonb)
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
    -- ── Required-field extraction & validation (mirrors EnquirySerializer) ──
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

    -- Optional fields — stored verbatim when present, blank otherwise.
    v_curriculum         := btrim(coalesce(payload->>'curriculum', ''));
    v_preferred_schedule := btrim(coalesce(payload->>'preferred_schedule', ''));

    -- ── Insert (id/reference/status/submitted_at are server-controlled) ────
    INSERT INTO public.enquiries (
        parent_name, email, whatsapp_number,
        student_name, child_age, child_grade, country,
        subject, curriculum, support_goals, preferred_schedule
    ) VALUES (
        v_parent_name, v_email, v_whatsapp_number,
        v_student_name, v_child_age, v_child_grade, v_country,
        v_subject, v_curriculum, v_support_goals, v_preferred_schedule
    )
    RETURNING reference INTO v_reference;

    RETURN v_reference;
END;
$$;

-- ── Execute grants: anonymous submissions + admin manual entry ──────────────
REVOKE ALL ON FUNCTION public.submit_enquiry(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_enquiry(jsonb) TO anon, authenticated;
