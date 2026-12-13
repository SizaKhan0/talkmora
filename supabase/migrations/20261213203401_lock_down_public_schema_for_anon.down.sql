-- Rollback only: restore public-schema access for anonymous clients.
-- This weakens the authentication boundary and should not be used casually.
GRANT USAGE ON SCHEMA public TO anon, PUBLIC;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO anon;
