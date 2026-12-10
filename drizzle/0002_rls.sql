-- Row-level security (RLS).
--
-- Why here and not only in the app: Supabase exposes every table in `public`
-- through its REST API using the public "anon" key. RLS makes sure that even if
-- someone talks to the database directly, they can only read published content
-- and only an editor can write.
--
-- Note: the Next.js server connects as the `postgres` role, which bypasses RLS.
-- Our service functions therefore ALSO filter on status = 'published'
-- (defence in depth).

-- Link editor profiles to Supabase Auth users.
ALTER TABLE public.profile
  ADD CONSTRAINT profile_user_id_auth_users_fk
  FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE;
--> statement-breakpoint

-- True when the signed-in user has an editor profile.
-- SECURITY DEFINER lets it read `profile` without tripping profile's own RLS.
CREATE OR REPLACE FUNCTION public.is_editor()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profile p
    WHERE p.user_id = auth.uid() AND p.role = 'editor'
  );
$$;
--> statement-breakpoint

ALTER TABLE public.category          ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.question          ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.organization      ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.creator           ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.resource          ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.question_resource ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.submission        ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.outreach_log      ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.profile           ENABLE ROW LEVEL SECURITY;--> statement-breakpoint

-- ---------- Public reads ----------
CREATE POLICY "public reads categories" ON public.category
  FOR SELECT TO anon, authenticated USING (true);--> statement-breakpoint

CREATE POLICY "public reads published questions" ON public.question
  FOR SELECT TO anon, authenticated USING (status = 'published');--> statement-breakpoint

-- Hidden after two failed link checks in a row.
CREATE POLICY "public reads published resources" ON public.resource
  FOR SELECT TO anon, authenticated USING (status = 'published' AND link_fail_count < 2);--> statement-breakpoint

CREATE POLICY "public reads organizations" ON public.organization
  FOR SELECT TO anon, authenticated USING (true);--> statement-breakpoint

CREATE POLICY "public reads creators" ON public.creator
  FOR SELECT TO anon, authenticated USING (true);--> statement-breakpoint

-- A link is visible only when both ends are visible (the subqueries are
-- themselves filtered by the policies above).
CREATE POLICY "public reads published links" ON public.question_resource
  FOR SELECT TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM public.question q WHERE q.id = question_id)
    AND EXISTS (SELECT 1 FROM public.resource r WHERE r.id = resource_id)
  );--> statement-breakpoint

-- ---------- Editor: full access ----------
CREATE POLICY "editor manages categories" ON public.category
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor manages questions" ON public.question
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor manages organizations" ON public.organization
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor manages creators" ON public.creator
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor manages resources" ON public.resource
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor manages links" ON public.question_resource
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor manages submissions" ON public.submission
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor manages outreach" ON public.outreach_log
  FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());--> statement-breakpoint
CREATE POLICY "editor reads own profile" ON public.profile
  FOR SELECT TO authenticated USING (user_id = auth.uid());--> statement-breakpoint

-- Submissions are inserted by the server (suggest form, with Turnstile and a
-- rate limit), not directly by anonymous clients, so there is no anon insert policy.
