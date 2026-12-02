-- Seed 001: Profile backfill & admin setup verification (NO passwords stored in SQL)
-- Execution order: Run AFTER all files in database/migrations/
--
-- IMPORTANT:
-- Do NOT insert plaintext passwords or create auth users directly in SQL.
-- Run `npm run setup:admin` inside `backend/` (with ADMIN_EMAIL, ADMIN_PASSWORD,
-- SUPABASE_URL, and SUPABASE_SERVICE_ROLE_KEY set in `backend/.env`) to create
-- the predefined administrator account securely via the Supabase Admin API.

-- Ensure any existing Supabase Auth users have a default 'student' profile row
INSERT INTO public.profiles (id, email, full_name, role)
SELECT
  u.id,
  LOWER(COALESCE(u.email, '')),
  COALESCE(
    NULLIF(TRIM(u.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(u.email, 'Student'), '@', 1)
  ),
  CASE
    WHEN COALESCE(u.raw_app_meta_data ->> 'role', '') = 'admin' THEN 'admin'
    ELSE 'student'
  END
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
