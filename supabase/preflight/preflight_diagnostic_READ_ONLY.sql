-- ============================================================================
-- Bloom Buds Academy — Supabase PREFLIGHT DIAGNOSTIC (READ-ONLY)
-- ============================================================================
-- Safe to run any number of times. It contains ONLY catalog SELECTs and one
-- anonymous DO block that emits NOTICE summaries. It does NOT create, modify,
-- delete, insert, grant, revoke or apply any migration state.
--
-- Run it in: Supabase Dashboard → SQL Editor → New query → paste → Run.
-- Review the result grids AND the "Messages" pane (NOTICE lines) below them.
-- ============================================================================

-- ─── 1. All tables in the public schema (with RLS flag + row estimates) ──────
SELECT c.relname                                   AS table_name,
       pg_get_userbyid(c.relowner)                 AS owner,
       c.relrowsecurity                            AS rls_enabled,
       c.reltuples::bigint                         AS estimated_rows
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('r', 'p')
ORDER BY c.relname;

-- ─── 2. Views related to enquiries / registrations / admins / enrolment ────
SELECT schemaname, viewname, viewowner
FROM pg_views
WHERE schemaname = 'public'
  AND (viewname ILIKE '%enquir%'
       OR viewname ILIKE '%registration%'
       OR viewname ILIKE '%enrol%'
       OR viewname ILIKE '%admin%')
ORDER BY viewname;

-- ─── 3. Sequences relevant to enquiries / references / registrations ────────
SELECT schemaname, sequencename, start_value, last_value
FROM pg_sequences
WHERE schemaname = 'public'
  AND (sequencename ILIKE '%enquir%'
       OR sequencename ILIKE '%reference%'
       OR sequencename ILIKE '%registration%'
       OR sequencename ILIKE '%admin%')
ORDER BY sequencename;

-- Total count of public sequences (context for the filtered list above):
SELECT count(*) AS total_public_sequences
FROM pg_sequences
WHERE schemaname = 'public';

-- ─── 4. Existing functions whose names could conflict with our migrations ──
SELECT routine_name,
       data_type    AS return_type,
       routine_type,
       security_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND (routine_name IN ('submit_enquiry',
                        'is_admin',
                        'set_enquiries_updated_at',
                        'guard_enquiries_reference',
                        'resync_enquiries_reference_seq')
       OR routine_name ILIKE '%enquir%'
       OR routine_name ILIKE '%registration%'
       OR routine_name ILIKE '%admin%')
ORDER BY routine_name;

-- ─── 5. Existing RLS policies on relevant tables ────────────────────────────
SELECT tablename,
       policyname,
       permissive,
       roles,
       cmd,
       qual         AS using_expression,
       with_check   AS with_check_expression
FROM pg_policies
WHERE schemaname = 'public'
  AND (tablename IN ('enquiries', 'admin_users')
       OR tablename ILIKE '%enquir%'
       OR tablename ILIKE '%registration%'
       OR tablename ILIKE '%enrol%'
       OR tablename ILIKE '%admin%')
ORDER BY tablename, policyname;

-- ─── 6. Column structure of any pre-existing relevant table ────────────────
-- (Empty result = no enquiries/admin/registration-shaped table exists yet.)
SELECT table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (table_name ILIKE '%enquir%'
       OR table_name ILIKE '%registration%'
       OR table_name ILIKE '%enrol%'
       OR table_name ILIKE '%admin%')
ORDER BY table_name, ordinal_position;

-- ─── 7. Triggers already attached to any relevant table ──────────────────────
SELECT event_object_table AS table_name,
       trigger_name,
       action_timing,
       event_manipulation,
       action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public'
  AND (event_object_table ILIKE '%enquir%'
       OR event_object_table ILIKE '%registration%'
       OR event_object_table ILIKE '%enrol%'
       OR event_object_table ILIKE '%admin%')
ORDER BY event_object_table, trigger_name;

-- ─── 8. Existing API privileges on relevant tables (anon / authenticated) ──
SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
  AND (table_name ILIKE '%enquir%'
       OR table_name ILIKE '%registration%'
       OR table_name ILIKE '%enrol%'
       OR table_name ILIKE '%admin%')
ORDER BY table_name, grantee, privilege_type;

-- ─── 9. Key-object existence snapshot + auth user count ─────────────────────
SELECT to_regclass('public.enquiries')                        AS enquiries_table,
       to_regclass('public.admin_users')                      AS admin_users_table,
       to_regclass('public.enquiries_reference_seq')          AS reference_sequence,
       to_regclass('supabase_migrations.schema_migrations')   AS supabase_cli_history,
       to_regclass('public.django_migrations')                 AS django_history_table,
       (SELECT count(*) FROM auth.users)                      AS auth_user_count;

-- ─── 10. NOTICE summary: exact row counts for every relevant table and any
--         migration-history table that exists (read-only dynamic counts). ────
DO $preflight$
DECLARE
    t   record;
    n   bigint;
BEGIN
    RAISE NOTICE '--- Bloom Buds Academy preflight (read-only) ---';

    FOR t IN
        SELECT c.relname AS tbl
        FROM pg_class c
        JOIN pg_namespace nsp ON nsp.oid = c.relnamespace
        WHERE nsp.nspname = 'public'
          AND c.relkind IN ('r', 'p')
          AND (c.relname ILIKE '%enquir%'
               OR c.relname ILIKE '%registration%'
               OR c.relname ILIKE '%enrol%'
               OR c.relname ILIKE '%admin%')
        ORDER BY c.relname
    LOOP
        EXECUTE format('SELECT count(*) FROM public.%I', t.tbl) INTO n;
        RAISE NOTICE 'Table public.% contains % row(s)', t.tbl, n;
    END LOOP;

    IF to_regclass('public.enquiries') IS NULL THEN
        RAISE NOTICE 'public.enquiries: does NOT exist yet (expected before migration 0001)';
    ELSE
        RAISE NOTICE 'public.enquiries: EXISTS — review columns in result 6 before applying 0001';
    END IF;

    IF to_regclass('public.admin_users') IS NULL THEN
        RAISE NOTICE 'public.admin_users: does NOT exist yet (expected before migration 0002)';
    ELSE
        RAISE NOTICE 'public.admin_users: EXISTS — review rows in result grids before applying 0002';
    END IF;

    IF to_regclass('supabase_migrations.schema_migrations') IS NULL THEN
        RAISE NOTICE 'supabase_migrations.schema_migrations: not present (no Supabase CLI migration history)';
    ELSE
        EXECUTE 'SELECT count(*) FROM supabase_migrations.schema_migrations' INTO n;
        RAISE NOTICE 'supabase_migrations.schema_migrations rows: %', n;
    END IF;

    IF to_regclass('public.django_migrations') IS NULL THEN
        RAISE NOTICE 'public.django_migrations: not present';
    ELSE
        EXECUTE 'SELECT count(*) FROM public.django_migrations' INTO n;
        RAISE NOTICE 'public.django_migrations rows: %', n;
    END IF;

    RAISE NOTICE 'Preflight complete — nothing was created, modified or deleted.';
END
$preflight$;
