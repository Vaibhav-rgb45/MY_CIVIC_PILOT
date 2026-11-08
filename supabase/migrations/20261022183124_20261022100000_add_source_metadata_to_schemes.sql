/*
  # Add source attribution and verification metadata to schemes

  ## Why
  The audit (Phase 4) requires each scheme record to carry traceable
  source metadata: the official source document URL, the source
  publication/update date, the date the record was last verified by
  our application, and a verification status. Without these, citizens
  cannot tell how current or authoritative a scheme record is, and the
  app cannot distinguish verified facts from unverified ones.

  ## Changes
  1. Add four nullable columns to the `schemes` table:
     - `source_url` (text) — URL of the official source document/page
     - `source_date` (date) — publication or last-update date of that source
     - `last_verified_date` (date) — date our team last checked the record
     - `verification_status` (text) — 'verified' | 'partially_verified' | 'unverified'
       with a CHECK constraint to enforce valid values.
  2. All columns are nullable so existing rows are not broken; the data
     migration in the next step will populate them for all active schemes.

  ## Security
  - No RLS or policy changes. The new columns are covered by the existing
    SELECT policy on `schemes` (is_active = true) and the read-only grants
    already in place.
  - No data is deleted or modified.
*/

ALTER TABLE schemes
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS source_date date,
  ADD COLUMN IF NOT EXISTS last_verified_date date,
  ADD COLUMN IF NOT EXISTS verification_status text
    DEFAULT 'verified'
    CHECK (verification_status IN ('verified', 'partially_verified', 'unverified'));
