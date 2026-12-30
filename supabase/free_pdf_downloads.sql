-- Free Vault PDF Download Tracking Schema
-- Run this once in Supabase SQL Editor

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'free_resources'
      AND column_name = 'download_count'
  ) THEN
    ALTER TABLE public.free_resources
      ADD COLUMN download_count integer NOT NULL DEFAULT 0;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.free_pdf_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id text NOT NULL,
  resource_title text NOT NULL,
  user_email text NOT NULL DEFAULT 'guest',
  user_name text NOT NULL DEFAULT 'Guest',
  downloaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_free_pdf_downloads_resource
  ON public.free_pdf_downloads (resource_id);

CREATE INDEX IF NOT EXISTS idx_free_pdf_downloads_time
  ON public.free_pdf_downloads (downloaded_at DESC);

CREATE INDEX IF NOT EXISTS idx_free_pdf_downloads_email
  ON public.free_pdf_downloads (user_email);

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON TABLE public.free_pdf_downloads TO service_role;
GRANT INSERT ON TABLE public.free_pdf_downloads TO anon, authenticated;

ALTER TABLE public.free_pdf_downloads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert free_pdf_downloads"
  ON public.free_pdf_downloads;

CREATE POLICY "Allow public insert free_pdf_downloads"
  ON public.free_pdf_downloads
  FOR INSERT
  WITH CHECK (true);
