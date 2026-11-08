/*
# Fix PMKVY official URL

The PMKVY (Pradhan Mantri Kaushal Vikas Yojana) official URL was pointing to
pmkvyproject.org which is a project tracking portal. The correct official
scheme portal is pmkvyofficial.gov.in (Ministry of Skill Development &
Entrepreneurship).

## Changes
- Update schemes.official_url and source_url for PMKVY to https://www.pmkvyofficial.gov.in
*/

UPDATE schemes
SET official_url = 'https://www.pmkvyofficial.gov.in',
    source_url = 'https://www.pmkvyofficial.gov.in',
    updated_at = now()
WHERE short_name = 'PMKVY';
