/*
# SargCRM foundation: profiles + attendance sessions

1. New Tables
- `profiles`
  - `id` (uuid, primary key, references auth.users) - one profile per signed-up user.
  - `employee_id` (text) - internal employee code, optional.
  - `display_name` (text) - person's full name shown in the UI.
  - `email` (text) - contact email, defaults to the auth email.
  - `role` (text) - one of ADMIN, HR, PROJECT_MANAGER, TEAM_LEADER, EMPLOYEE.
  - `department`, `designation` (text, optional) - org details.
  - `active` (boolean) - soft activation flag, default true.
  - `created_at`, `updated_at` (timestamptz).
- `attendance_sessions`
  - `id` (uuid, primary key) - one open or completed attendance session.
  - `user_id` (uuid, not null, defaults to the authenticated user) - owner.
  - `started_at` (timestamptz, not null) - check-in moment.
  - `ended_at` (timestamptz, nullable) - check-out moment; null while open.
  - `regular_seconds` (integer) - accumulated regular seconds for the session.
  - `created_at` (timestamptz).

2. Security
- RLS enabled on both tables.
- `profiles`: SELECT for authenticated (team directory, intentional shared read);
  UPDATE only on own row and only for display/department/designation columns
  (role and active are not updatable through the API). No client INSERT/DELETE:
  profiles are created by the signup trigger below.
- `attendance_sessions`: owner-scoped SELECT / INSERT / UPDATE / DELETE via auth.uid().
- Explicit GRANTs to `authenticated` only; the app always requires sign-in.
- New trigger function `handle_new_user` runs as SECURITY DEFINER on signup and
  creates the matching profile. The very first account becomes ADMIN, all later
  accounts become EMPLOYEE. EXECUTE revoked from PUBLIC/anon.

3. Notes
- The partial unique index guarantees at most one open session per user, so a
  "check in" insert can never create two open sessions.
- Migration is idempotent: IF NOT EXISTS / DROP ... IF EXISTS everywhere.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  employee_id text NOT NULL DEFAULT '',
  display_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'EMPLOYEE',
  department text,
  designation text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.attendance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  regular_seconds integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS attendance_sessions_one_open_per_user
  ON public.attendance_sessions (user_id) WHERE ended_at IS NULL;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (display_name, department, designation) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance_sessions TO authenticated;

DROP POLICY IF EXISTS "authenticated_read_profiles" ON public.profiles;
CREATE POLICY "authenticated_read_profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "users_update_own_profile" ON public.profiles;
CREATE POLICY "users_update_own_profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "select_own_attendance_sessions" ON public.attendance_sessions;
CREATE POLICY "select_own_attendance_sessions"
  ON public.attendance_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_attendance_sessions" ON public.attendance_sessions;
CREATE POLICY "insert_own_attendance_sessions"
  ON public.attendance_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_attendance_sessions" ON public.attendance_sessions;
CREATE POLICY "update_own_attendance_sessions"
  ON public.attendance_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_attendance_sessions" ON public.attendance_sessions;
CREATE POLICY "delete_own_attendance_sessions"
  ON public.attendance_sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, 'user'), '@', 1)),
    CASE WHEN NOT EXISTS (SELECT 1 FROM public.profiles) THEN 'ADMIN' ELSE 'EMPLOYEE' END
  );
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;
