-- Rollback only: restores the pre-migration anon grants.
-- This intentionally weakens least-privilege posture; RLS remains enabled.
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL PRIVILEGES ON TABLES TO anon;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO anon;
