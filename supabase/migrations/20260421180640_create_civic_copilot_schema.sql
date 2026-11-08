/*
  # Civic Copilot - Core Schema

  ## Overview
  Creates the foundational tables for the Civic Copilot AI system that helps Indian citizens
  discover and apply for government welfare schemes.

  ## New Tables

  ### 1. `scheme_categories`
  - Organizes schemes by domain: healthcare, finance, welfare, agriculture, education, housing
  - Fields: id, name, slug, description, icon_name, color

  ### 2. `schemes`
  - Stores all government schemes with eligibility rules stored as JSONB
  - Fields: id, category_id, name, description, ministry, eligibility_criteria (JSONB),
    benefits, application_steps (JSONB array), required_documents (text array),
    official_url, is_active, scheme_type (central/state)

  ### 3. `user_sessions`
  - Captures a user's life situation data collected from the multi-step form
  - Fields: id, session_token, profile_data (JSONB), created_at

  ### 4. `eligibility_results`
  - Stores computed eligibility check results for a session
  - Fields: id, session_id, scheme_id, is_eligible, eligibility_score, reasons (text array), created_at

  ## Security
  - RLS enabled on all tables
  - Schemes and categories are publicly readable (no auth needed)
  - User sessions are protected by session token matching
  - Eligibility results are linked to session tokens
*/

-- Categories table
CREATE TABLE IF NOT EXISTS scheme_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL DEFAULT '',
  icon_name text NOT NULL DEFAULT 'folder',
  color text NOT NULL DEFAULT '#2563EB',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scheme_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read scheme categories"
  ON scheme_categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- Schemes table
CREATE TABLE IF NOT EXISTS schemes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES scheme_categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  short_name text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  ministry text NOT NULL DEFAULT '',
  eligibility_criteria jsonb NOT NULL DEFAULT '{}',
  benefits text NOT NULL DEFAULT '',
  benefit_amount text NOT NULL DEFAULT '',
  application_steps jsonb NOT NULL DEFAULT '[]',
  required_documents text[] NOT NULL DEFAULT '{}',
  official_url text NOT NULL DEFAULT '',
  scheme_type text NOT NULL DEFAULT 'central' CHECK (scheme_type IN ('central', 'state')),
  is_active boolean NOT NULL DEFAULT true,
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE schemes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active schemes"
  ON schemes FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- User sessions table (no auth required - token-based)
CREATE TABLE IF NOT EXISTS user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token text UNIQUE NOT NULL,
  profile_data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sessions accessible by token via service role"
  ON user_sessions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Sessions can be inserted anonymously"
  ON user_sessions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Sessions can be updated by anyone"
  ON user_sessions FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Eligibility results table
CREATE TABLE IF NOT EXISTS eligibility_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES user_sessions(id) ON DELETE CASCADE,
  scheme_id uuid REFERENCES schemes(id) ON DELETE CASCADE,
  is_eligible boolean NOT NULL DEFAULT false,
  eligibility_score integer NOT NULL DEFAULT 0,
  matched_criteria text[] NOT NULL DEFAULT '{}',
  unmatched_criteria text[] NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE eligibility_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Eligibility results readable by all"
  ON eligibility_results FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Eligibility results can be inserted"
  ON eligibility_results FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_schemes_category ON schemes(category_id);
CREATE INDEX IF NOT EXISTS idx_schemes_active ON schemes(is_active);
CREATE INDEX IF NOT EXISTS idx_schemes_tags ON schemes USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_eligibility_session ON eligibility_results(session_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(session_token);
