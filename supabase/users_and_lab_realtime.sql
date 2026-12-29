-- Real-Time Practice Lab & Users Tracking Schema + Permissions
-- Run this once in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.lab_progress (
  session_id text PRIMARY KEY,
  user_id uuid NULL,
  email text NULL,
  full_name text NULL,
  overall_percent integer NOT NULL DEFAULT 0,
  completed_challenges integer NOT NULL DEFAULT 0,
  shopkori_done integer NOT NULL DEFAULT 0,
  drills_done integer NOT NULL DEFAULT 0,
  api_done integer NOT NULL DEFAULT 0,
  sql_done integer NOT NULL DEFAULT 0,
  python_done integer NOT NULL DEFAULT 0,
  github_verified boolean NOT NULL DEFAULT false,
  is_online boolean NOT NULL DEFAULT true,
  last_active_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lab_progress
  ADD COLUMN IF NOT EXISTS is_online boolean NOT NULL DEFAULT true;

ALTER TABLE public.user_learning_progress
  ADD COLUMN IF NOT EXISTS is_online boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS last_active_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_lab_progress_last_active
  ON public.lab_progress (last_active_at DESC);

CREATE INDEX IF NOT EXISTS idx_lab_progress_email
  ON public.lab_progress (email);

-- Grant table permissions to Supabase roles (fixes "permission denied for table")
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.lab_progress TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.lab_progress TO anon, authenticated;

GRANT ALL ON TABLE public.user_learning_progress TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.user_learning_progress TO authenticated;

GRANT ALL ON TABLE public.learning_days TO service_role;
GRANT SELECT ON TABLE public.learning_days TO anon, authenticated;

ALTER TABLE public.lab_progress ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'lab_progress' AND policyname = 'Allow public insert lab_progress'
  ) THEN
    CREATE POLICY "Allow public insert lab_progress"
      ON public.lab_progress FOR INSERT WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'lab_progress' AND policyname = 'Allow public update lab_progress'
  ) THEN
    CREATE POLICY "Allow public update lab_progress"
      ON public.lab_progress FOR UPDATE USING (true) WITH CHECK (true);
  END IF;
END $$;

-- Enable Supabase Realtime on tables watched by /admin Users & Lab
ALTER TABLE IF EXISTS public.user_learning_progress REPLICA IDENTITY FULL;
ALTER TABLE IF EXISTS public.lab_progress REPLICA IDENTITY FULL;
ALTER TABLE IF EXISTS public.ebook_orders REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.user_learning_progress;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.lab_progress;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.ebook_orders;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;
