/*
  # Correct scheme data against official sources (Oct 2026 audit)

  ## Why
  Verification against official sources found four scheme records with
  stale or incorrect information. These are P1 (materially incorrect
  government information) fixes.

  ## Changes
  1. PMVVY — scheme closed to new subscriptions on 31 March 2023 (LIC).
     Set is_active = false so it is no longer surfaced to citizens.
     Data row is preserved (not deleted) for reference.
  2. PMKVY — official portal is pmkvyproject.org, not pmkvyofficial.org.
     Update official_url.
  3. PMMVY — restructured (PMMVY 2.0) into 2 instalments (Rs 3,000 +
     Rs 2,000 = Rs 5,000 for first child; Rs 6,000 for second child if
     girl). Official portal is pmmvy.wcd.gov.in. Update benefit_amount,
     application_steps, and official_url.
  4. MUDRA — Tarun Plus category added (up to Rs 20 lakh) w.e.f.
     24 Oct 2024. Update benefit_amount to reflect current ceiling.

  ## Security
  - No RLS or policy changes.
  - No data deleted; PMVVY is retained but deactivated.
*/

-- 1. PMVVY: closed to new subscriptions since 31 March 2023
UPDATE schemes
SET is_active = false,
    updated_at = now()
WHERE short_name = 'PMVVY';

-- 2. PMKVY: correct official portal
UPDATE schemes
SET official_url = 'https://www.pmkvyproject.org',
    updated_at = now()
WHERE short_name = 'PMKVY';

-- 3. PMMVY: restructured instalments + correct official portal
UPDATE schemes
SET benefit_amount = 'Rs 5,000 for first child (Rs 3,000 + Rs 2,000); Rs 6,000 for second child if girl',
    official_url = 'https://pmmvy.wcd.gov.in',
    application_steps = '[
      {"step":1,"title":"Register at Anganwadi","description":"Register your pregnancy at the nearest Anganwadi centre or health centre"},
      {"step":2,"title":"First Instalment","description":"Rs 3,000 on registration of pregnancy and at least one ante-natal check-up within 6 months of LMP"},
      {"step":3,"title":"Second Instalment","description":"Rs 2,000 after childbirth registration and first cycle of BCG, OPV, DPT and Hepatitis-B vaccination"},
      {"step":4,"title":"Bank Transfer","description":"All amounts are directly transferred to your Aadhaar-linked bank or post office account"}
    ]'::jsonb,
    updated_at = now()
WHERE short_name = 'PMMVY';

-- 4. MUDRA: Tarun Plus added (up to Rs 20 lakh) w.e.f. 24 Oct 2024
UPDATE schemes
SET benefit_amount = 'Up to Rs 20 lakh (collateral-free; Tarun Plus up to Rs 20 lakh for prior Tarun borrowers)',
    updated_at = now()
WHERE short_name = 'PMMY / MUDRA Loan';
