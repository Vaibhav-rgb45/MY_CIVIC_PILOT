/*
  # Revoke anon grants on user-specific tables

  ## Why
  The previous migration created user_profiles and saved_schemes with
  RLS enabled and authenticated-only policies. However, Postgres
  grants table privileges to PUBLIC by default during creation, which
  means the anon role inherited SELECT/INSERT/UPDATE/DELETE grants.
  RLS blocks the rows (no anon policy = no rows returned), but
  revoking the grants is best practice — least privilege.

  ## Changes
  - REVOKE all privileges on user_profiles and saved_schemes from anon.
  - Keep authenticated grants as they are (SELECT/INSERT/UPDATE on
    user_profiles, SELECT/INSERT/DELETE on saved_schemes).
*/

REVOKE SELECT, INSERT, UPDATE, DELETE ON user_profiles FROM anon;
REVOKE SELECT, INSERT, UPDATE, DELETE ON saved_schemes FROM anon;
