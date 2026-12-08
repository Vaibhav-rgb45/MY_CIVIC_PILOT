# Project memory

## Product intent & audience

- Multilingual eligibility-checker app (Vite + React) targeting Indian users: eligibility form → results/report flow with progress steps.
- Four active languages: English, Hindi, Marathi, Urdu (Urdu implies RTL support needs).

## Brand personality & voice

- Supportive, plain-language tone; "good-news" / "no-match" messaging for results.
- Date and step progress localized ("Step 2 of 5", calendar formats per language).

## Visual design & UX direction

- Progress indicator on the form (step count + percent complete).
- Results panel with summary counts, filter buttons, and a category dropdown; disclaimer footer.
- Per-language possessive/name formatting kept language-neutral to ease translation.

## Decisions, constraints & rationale

- Custom lightweight i18n: single translation function with placeholder interpolation; per-language dictionaries (~80 phrases each) rather than an i18n library.
- Dictionary edits anchored to unique neighboring lines to avoid ambiguity in shared text.
- Shared/duplicate anchor text between Hindi and Marathi blocks handled by using unique preceding lines.
- Localized dates render per selected language's calendar format.

## Open questions & assumptions

- Urdu RTL layout on the form and results screens is unverified in a real browser.
- Actual language-switching UX untested; type check, lint, and production build pass.
- Marathi income label was corrected — other languages may have similar minor inaccuracies worth reviewing.