-- ============================================================================
-- Bloom Buds Academy — Supabase migration 0004: initial administrator (TEMPLATE)
-- ============================================================================
-- IMPORTANT — this file is a TEMPLATE and must NOT be run as-is.
--
-- Prerequisites (do these first, in order):
--   1. Supabase Dashboard → Authentication → Users → "Add user" →
--      "Create new user": enter the administrator's real email and a strong
--      password, enable "Auto Confirm User", and create the user.
--   2. Supabase Dashboard → Authentication → Providers → Email:
--      turn OFF "Allow new users to sign up" so nobody else can self-register
--      an account. The allowlist below blocks their data access anyway; this
--      switch stops unauthorised accounts from existing at all.
--
-- THEN edit the placeholder in the INSERT below, replacing
--   <ADMIN_EMAIL@example.com>
-- with the exact email used in step 1 (keep the surrounding single quotes),
-- and run this file in the SQL Editor. It links the allowlist row to the auth
-- user by email, so the user_id can never be guessed or mistyped.
--
-- To add a second administrator later: repeat step 1 for the new email, add
-- another INSERT with that email, and run just the INSERT.
-- To remove an administrator: DELETE FROM public.admin_users WHERE email = '…';
-- (Consider also deleting the auth user afterwards.)
-- ============================================================================

INSERT INTO public.admin_users (user_id, email)
SELECT u.id, u.email
FROM auth.users AS u
WHERE lower(u.email) = lower('<ADMIN_EMAIL@example.com>')
ON CONFLICT (email) DO NOTHING;

-- If the statement reports "INSERT 0 0", the email did not match an auth user —
-- check step 1 (the user must already exist and be confirmed) and retry.
