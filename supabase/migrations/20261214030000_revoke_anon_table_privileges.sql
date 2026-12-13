-- Keep browser clients authenticated before accessing application tables.
-- RLS policies already scope authenticated users; anon should have no direct
-- table privileges at all. This does not affect auth signup/verification APIs.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE ALL PRIVILEGES ON TABLES FROM anon;

-- Trigger helper is invoked by PostgreSQL triggers, not by browser clients.
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM anon;
