/*
# Fix orphaned table security and prevent duplicate saved schemes

## Purpose
1. Add RLS policies + grants to `user_sessions` and `eligibility_results` so they are
   properly secured (owner-scoped) and reachable via the Data API.
2. Add a unique constraint on `saved_schemes(user_id, scheme_id)` to prevent duplicates.

## Changes
### user_sessions: add user_id column, grants, 4 owner-scoped policies
### eligibility_results: grants, 4 owner-scoped policies via parent session
### saved_schemes: unique constraint on (user_id, scheme_id)
*/

-- 1. Add user_id column to user_sessions for owner-scoped RLS
ALTER TABLE user_sessions
  ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid();

-- 2. Grant + policies for user_sessions
GRANT SELECT, INSERT, UPDATE, DELETE ON user_sessions TO authenticated;

DROP POLICY IF EXISTS "select_own_sessions" ON user_sessions;
CREATE POLICY "select_own_sessions" ON user_sessions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_sessions" ON user_sessions;
CREATE POLICY "insert_own_sessions" ON user_sessions
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_sessions" ON user_sessions;
CREATE POLICY "update_own_sessions" ON user_sessions
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_sessions" ON user_sessions;
CREATE POLICY "delete_own_sessions" ON user_sessions
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- 3. Grant + policies for eligibility_results (owner-scoped via parent session)
GRANT SELECT, INSERT, UPDATE, DELETE ON eligibility_results TO authenticated;

DROP POLICY IF EXISTS "select_own_eligibility_results" ON eligibility_results;
CREATE POLICY "select_own_eligibility_results" ON eligibility_results
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_sessions
      WHERE user_sessions.id = eligibility_results.session_id
      AND user_sessions.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "insert_own_eligibility_results" ON eligibility_results;
CREATE POLICY "insert_own_eligibility_results" ON eligibility_results
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_sessions
      WHERE user_sessions.id = eligibility_results.session_id
      AND user_sessions.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "update_own_eligibility_results" ON eligibility_results;
CREATE POLICY "update_own_eligibility_results" ON eligibility_results
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_sessions
      WHERE user_sessions.id = eligibility_results.session_id
      AND user_sessions.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_sessions
      WHERE user_sessions.id = eligibility_results.session_id
      AND user_sessions.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "delete_own_eligibility_results" ON eligibility_results;
CREATE POLICY "delete_own_eligibility_results" ON eligibility_results
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_sessions
      WHERE user_sessions.id = eligibility_results.session_id
      AND user_sessions.user_id = auth.uid()
    )
  );

-- 4. Unique constraint on saved_schemes (drop existing constraint if present, recreate)
ALTER TABLE saved_schemes DROP CONSTRAINT IF EXISTS saved_schemes_user_id_scheme_id_key;
CREATE UNIQUE INDEX IF NOT EXISTS saved_schemes_user_id_scheme_id_idx
  ON saved_schemes (user_id, scheme_id);
