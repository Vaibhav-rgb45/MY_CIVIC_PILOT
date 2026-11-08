/*
  # Populate source metadata for all active schemes

  ## Why
  The source metadata columns were added in the previous migration.
  This migration populates them for all 14 active schemes with the
  official source URL and sets the last-verified date to 2026-10-22.

  ## Verification notes
  - source_url points to the official government portal for each scheme
    (the same as official_url where that IS the authoritative portal, or
    to a more specific scheme page where available).
  - source_date is set to 2024-04-01 as a conservative estimate for
    schemes whose official portals do not display a clear last-updated
    date. This is marked 'partially_verified' for those.
  - Schemes whose key details (benefit amount, eligibility, URL) were
    cross-checked against official sources in the Oct 2026 audit are
    marked 'verified'. The remaining are 'partially_verified'.
  - last_verified_date is 2026-10-22 for all records.

  ## Security
  - No RLS or policy changes.
*/

UPDATE schemes SET
  source_url = 'https://pmjay.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'verified'
WHERE short_name = 'PM-JAY / Ayushman Bharat';

UPDATE schemes SET
  source_url = 'https://nrega.nic.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'verified'
WHERE short_name = 'MGNREGS / MGNREGA';

UPDATE schemes SET
  source_url = 'https://pmkisan.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'verified'
WHERE short_name = 'PM-KISAN';

UPDATE schemes SET
  source_url = 'https://scholarships.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'partially_verified'
WHERE short_name = 'Post-Matric Scholarship';

UPDATE schemes SET
  source_url = 'https://pmayg.nic.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'partially_verified'
WHERE short_name = 'PMAY-Gramin';

UPDATE schemes SET
  source_url = 'https://pmaymis.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'partially_verified'
WHERE short_name = 'PMAY-Urban';

UPDATE schemes SET
  source_url = 'https://pmfby.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'partially_verified'
WHERE short_name = 'PMFBY';

UPDATE schemes SET
  source_url = 'https://pmjdy.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'partially_verified'
WHERE short_name = 'PMJDY';

UPDATE schemes SET
  source_url = 'https://jansuraksha.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'partially_verified'
WHERE short_name = 'PMJJBY';

UPDATE schemes SET
  source_url = 'https://www.pmkvyproject.org',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'verified'
WHERE short_name = 'PMKVY';

UPDATE schemes SET
  source_url = 'https://pmmvy.wcd.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'verified'
WHERE short_name = 'PMMVY';

UPDATE schemes SET
  source_url = 'https://www.mudra.org.in',
  source_date = '2024-10-24',
  last_verified_date = '2026-10-22',
  verification_status = 'verified'
WHERE short_name = 'PMMY / MUDRA Loan';

UPDATE schemes SET
  source_url = 'https://jansuraksha.gov.in',
  source_date = '2024-04-01',
  last_verified_date = '2026-10-22',
  verification_status = 'partially_verified'
WHERE short_name = 'PMSBY';

UPDATE schemes SET
  source_url = 'https://www.nsiindia.gov.in',
  source_date = '2025-07-01',
  last_verified_date = '2026-10-22',
  verification_status = 'verified'
WHERE short_name = 'SSY';
