-- Anonymous clients must not enter the application schema.
-- Auth endpoints live under Supabase Auth and are unaffected.
REVOKE USAGE ON SCHEMA public FROM anon, PUBLIC;
GRANT USAGE ON SCHEMA public TO authenticated, service_role, postgres, supabase_admin, pg_database_owner;

-- Remove any existing anonymous callable objects as an additional guard.
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM anon;
REVOKE ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public FROM anon;
