-- ============================================================================
-- Bloom Buds Academy — legacy data import TEMPLATE (Render PostgreSQL → Supabase)
-- ============================================================================
-- Use this ONLY if the Render PostgreSQL database contains real enquiry rows
-- (see the Render data-check query in README → "Data migration"). If Render is
-- empty, skip this file entirely — the Supabase schema starts fresh.
--
-- How to use:
--   1. Export the rows from Render (Dashboard → your PostgreSQL database →
--      SQL editor / query console) with:
--
--        SELECT id, reference, parent_name, email, whatsapp_number,
--               student_name, child_age, child_grade, country,
--               subject, curriculum, support_goals, preferred_schedule,
--               status, submitted_at
--        FROM registrations_enquiry
--        ORDER BY id;
--
--      Copy the result rows (CSV or tab-separated) locally. Do NOT modify the
--      Render database itself.
--   2. Convert the rows into INSERT statements below, one per row, filling in
--      every value placeholder from the export. Keep the ORIGINAL reference
--      and submitted_at values so history is preserved exactly.
--   3. Run this file in the Supabase SQL Editor as `postgres`.
--   4. Run the final resync statement so new REG-#### numbers continue after
--      the highest imported one (this is mandatory — it prevents collisions).
--
-- Duplicate protection: ON CONFLICT (reference) DO NOTHING, so re-running the
-- import can never create duplicate rows for the same registration reference.
-- ============================================================================

INSERT INTO public.enquiries (
    reference, parent_name, email, whatsapp_number,
    student_name, child_age, child_grade, country,
    subject, curriculum, support_goals, preferred_schedule,
    status, submitted_at
) VALUES (
    'REG-0001',              -- reference    (original REG-#### string)
    'Parent Full Name',       -- parent_name
    'parent@example.com',     -- email
    '+234 706 219 1221',     -- whatsapp_number
    'Student Full Name',      -- student_name
    7,                        -- child_age
    'Year 3',                 -- child_grade
    'Nigeria',                -- country
    'Reading support',        -- subject
    'British',                -- curriculum ('' if it was blank)
    'Improve reading fluency',-- support_goals
    'Weekday evenings',       -- preferred_schedule ('' if blank)
    'new',                    -- status (new/reviewed/contacted/enrolled/closed)
    '2026-01-05 14:30:00+00' -- submitted_at (original timestamp, ISO format)
)
ON CONFLICT (reference) DO NOTHING;

-- ── Mandatory after ALL rows are inserted ────────────────────────────────────
SELECT public.resync_enquiries_reference_seq();
