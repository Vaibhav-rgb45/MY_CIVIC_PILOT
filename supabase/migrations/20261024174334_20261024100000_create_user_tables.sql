/*
  # User profiles, saved schemes, and user preferences tables

  ## Why
  The login/registration feature requires per-user data tables for
  storing profiles, saved government schemes, and preferences. These
  tables must be owner-scoped with RLS so each authenticated user can
  only access their own records.

  ## New Tables

  ### 1. `user_profiles`
  - Stores the user's display name and state preference.
  - `id` (uuid, PK, references auth.users, ON DELETE CASCADE)
  - `display_name` (text, not null)
  - `preferred_state` (text, nullable — Indian state name)
  - `preferred_language` (text, default 'en' — 'en', 'hi', 'mr')
  - `created_at`, `updated_at` (timestamptz)

  ### 2. `saved_schemes`
  - Stores schemes a user has bookmarked for later reference.
  - `id` (uuid, PK)
  - `user_id` (uuid, NOT NULL, DEFAULT auth.uid(), references auth.users, ON DELETE CASCADE)
  - `scheme_id` (uuid, NOT NULL, references schemes(id), ON DELETE CASCADE)
  - `created_at` (timestamptz)
  - UNIQUE constraint on (user_id, scheme_id) to prevent duplicates.

  ## Security
  - RLS enabled on both tables.
  - `user_profiles`: id = auth.uid() ownership check. Only the owner
    can SELECT, INSERT (via upsert), and UPDATE their own profile.
    No DELETE — profiles are removed automatically when auth.users
    row is deleted (CASCADE).
  - `saved_schemes`: user_id = auth.uid() ownership check. Only the
    owner can SELECT, INSERT, and DELETE their own saved schemes.
    No UPDATE needed (bookmark is create-or-delete, not editable).
  - Grants restricted to `authenticated` only — `anon` cannot access
    either table. This is correct because the app has a sign-in screen
    and these are per-user tables.
  - `user_profiles.id` defaults to `auth.uid()` via the FK reference to
    auth.users(id) — the insert from the client will set id = auth.uid()
    explicitly in the upsert.
  - `saved_schemes.user_id` defaults to `auth.uid()` so client inserts
    that omit user_id still satisfy the INSERT policy's WITH CHECK.
*/

-- 1. user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  preferred_state text,
  preferred_language text NOT NULL DEFAULT 'en',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON user_profiles TO authenticated;

DROP POLICY IF EXISTS "select_own_profile" ON user_profiles;
CREATE POLICY "select_own_profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON user_profiles;
CREATE POLICY "insert_own_profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON user_profiles;
CREATE POLICY "update_own_profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2. saved_schemes table
CREATE TABLE IF NOT EXISTS saved_schemes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  scheme_id uuid NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, scheme_id)
);

ALTER TABLE saved_schemes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON saved_schemes TO authenticated;

DROP POLICY IF EXISTS "select_own_saved_schemes" ON saved_schemes;
CREATE POLICY "select_own_saved_schemes"
  ON saved_schemes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_saved_schemes" ON saved_schemes;
CREATE POLICY "insert_own_saved_schemes"
  ON saved_schemes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_saved_schemes" ON saved_schemes;
CREATE POLICY "delete_own_saved_schemes"
  ON saved_schemes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_saved_schemes_user ON saved_schemes(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_schemes_scheme ON saved_schemes(scheme_id);
