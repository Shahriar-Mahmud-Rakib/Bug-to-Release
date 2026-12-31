-- Migration: Persistent Multi-Turn AI Chat History & Email-Linked Quota
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.ai_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  user_email text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  mode text NOT NULL DEFAULT 'tutor' CHECK (mode IN ('grader', 'tutor')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_email_created
  ON public.ai_chat_messages (user_email, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_session
  ON public.ai_chat_messages (user_email, session_id, created_at ASC);

ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'ai_chat_messages'
      AND policyname = 'Service role full access on ai_chat_messages'
  ) THEN
    CREATE POLICY "Service role full access on ai_chat_messages"
      ON public.ai_chat_messages
      FOR ALL
      USING (auth.role() = 'service_role')
      WITH CHECK (auth.role() = 'service_role');
  END IF;
END $$;

