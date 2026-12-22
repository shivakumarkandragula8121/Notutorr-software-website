-- Enable Row-Level Security (RLS) on every remaining table in the public schema
-- This guarantees default-deny isolation against external Supabase PostgREST anon/authenticated keys
-- while the Notutorr Express backend continues operating via privileged pooler credentials.

DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public' AND NOT rowsecurity
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', rec.tablename);
  END LOOP;
END
$$;
