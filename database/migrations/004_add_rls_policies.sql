-- Migration 004: Enable Row Level Security (RLS) and configure policies
-- Execution order: 4 of 4
-- Safe to run multiple times (idempotent).

-- Security definer helper avoids recursive RLS lookups on public.profiles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Internships: public read, admin-only write
DROP POLICY IF EXISTS "Public can read internships" ON public.internships;
CREATE POLICY "Public can read internships"
  ON public.internships
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert internships" ON public.internships;
CREATE POLICY "Admins can insert internships"
  ON public.internships
  FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update internships" ON public.internships;
CREATE POLICY "Admins can update internships"
  ON public.internships
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete internships" ON public.internships;
CREATE POLICY "Admins can delete internships"
  ON public.internships
  FOR DELETE
  USING (public.is_admin());

-- Profiles: users can view/update their own profile (without changing role); admins can view all
DROP POLICY IF EXISTS "Users can view own profile or admin all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin all"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Applications: students can read/create their own; admins can read/update/delete all
DROP POLICY IF EXISTS "Students view own applications and admins view all" ON public.applications;
CREATE POLICY "Students view own applications and admins view all"
  ON public.applications
  FOR SELECT
  USING (auth.uid() = student_id OR public.is_admin());

DROP POLICY IF EXISTS "Students can create own applications" ON public.applications;
CREATE POLICY "Students can create own applications"
  ON public.applications
  FOR INSERT
  WITH CHECK (auth.uid() = student_id AND NOT public.is_admin());

DROP POLICY IF EXISTS "Admins can update applications" ON public.applications;
CREATE POLICY "Admins can update applications"
  ON public.applications
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete applications" ON public.applications;
CREATE POLICY "Admins can delete applications"
  ON public.applications
  FOR DELETE
  USING (public.is_admin());

-- Legacy registrations table: restrict direct client access to admins only
DROP POLICY IF EXISTS "Admins can manage legacy registrations" ON public.registrations;
CREATE POLICY "Admins can manage legacy registrations"
  ON public.registrations
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
