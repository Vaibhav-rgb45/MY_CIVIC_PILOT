/*
  # Lock down RLS policies and revoke excessive write grants

  ## Why
  Security audit found that user_sessions had a SELECT policy with
  `USING (true)` — anyone with the anon key could read every stored
  citizen profile — and an UPDATE policy with `USING (true)`. The app
  also never needs to write to user_sessions or eligibility_results
  from the client (eligibility is computed in the browser and the UI
  promises "no personal data stored"), so those tables must be
  inaccessible from the anon/authenticated roles.

  ## Changes
  1. scheme_categories / schemes — keep public read-only SELECT
     policy; REVOKE INSERT/UPDATE/DELETE from anon and authenticated
     so scheme records cannot be tampered with via the Data API.
  2. user_sessions — drop the open SELECT and UPDATE policies so the
     anon key can no longer read or modify stored profiles. Table and
     existing data are preserved (no DROP, no DELETE) for any future
     server-side admin use; only the service role can reach them.
  3. eligibility_results — drop the open SELECT and INSERT policies.
     Table is preserved but locked from the anon/authenticated roles.
  4. Revoke all write privileges (INSERT/UPDATE/DELETE) from
     anon/authenticated on user_sessions and eligibility_results.

  ## Security
  - schemes & scheme_categories: public SELECT only (read-only catalog).
  - user_sessions & eligibility_results: no anon/authenticated access.
  - No data is deleted or modified; only access is restricted.
*/

-- 1. scheme_categories: read-only catalog
REVOKE INSERT, UPDATE, DELETE ON scheme_categories FROM anon, authenticated;

-- 2. schemes: read-only catalog
REVOKE INSERT, UPDATE, DELETE ON schemes FROM anon, authenticated;

-- 3. user_sessions: remove open policies, lock down
DROP POLICY IF EXISTS "Sessions accessible by token via service role" ON user_sessions;
DROP POLICY IF EXISTS "Sessions can be inserted anonymously" ON user_sessions;
DROP POLICY IF EXISTS "Sessions can be updated by anyone" ON user_sessions;
REVOKE SELECT, INSERT, UPDATE, DELETE ON user_sessions FROM anon, authenticated;

-- 4. eligibility_results: remove open policies, lock down
DROP POLICY IF EXISTS "Eligibility results readable by all" ON eligibility_results;
DROP POLICY IF EXISTS "Eligibility results can be inserted" ON eligibility_results;
REVOKE SELECT, INSERT, UPDATE, DELETE ON eligibility_results FROM anon, authenticated;
