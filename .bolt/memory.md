# Project memory

## Product intent & audience

- Multilingual eligibility-checker app "Civic Copilot" (Vite + React) targeting Indian users: eligibility form → results/report flow with progress steps; screens include Hero, Dashboard, SchemeSearch, Header.
- ~14 government schemes in a local verified scheme database (eligibility criteria, required documents, application steps, official links).
- Four active languages: English, Hindi, Marathi, Urdu (Urdu implies RTL support needs).
- Voice dictation on the eligibility form for name, age, income, family size, girl-child age, and land area fields; listens in the selected header language.
- "Pilot" support chatbot: floating button on every page, mobile-friendly chat window; answers eligibility, documents, application steps, and official links from the scheme database; four quick-question buttons ("Check eligibility" deep-links into the 5-step form); asks only necessary questions; loading and error states; disclaimer that final eligibility is determined by the official government authority; never requests credentials.
- Source code lives in a public GitHub repo (Vaibhav-rgb45/MY_CIVIC_PILOT); user cares about keeping secrets out of it.

## Brand personality & voice

- Supportive, plain-language tone; "good-news" / "no-match" results messaging.
- Localized step progress ("Step 2 of 5"), dates, and voice-control labels in all four languages.
- Pilot: simple, friendly, grounded answers; admits limits rather than inventing rules or links.

## Visual design & UX direction

- Progress indicator on the form (step count + percent complete).
- Mic button beside dictatable fields; pulses red while listening; hidden on browsers without speech recognition (graceful degradation).
- Results panel with summary counts, filter buttons, category dropdown, disclaimer footer.
- Pilot: floating blue bottom-right button on all pages; clean mobile-friendly chat window; respects RTL for Urdu.
- Per-language formatting kept language-neutral to ease translation.

## Decisions, constraints & rationale

- Custom lightweight i18n: single translation function with placeholder interpolation; per-language dictionaries (~80+ phrases each), now including Pilot chat strings; dictionary edits anchored to unique neighboring lines to avoid duplicate-anchor ambiguity.
- Rule-based Pilot answer engine over the existing scheme database — no LLM integration existed to reuse; no new packages, no per-message API costs (consistent with `.bolt/prompt` package restraint).
- Browser-based speech recognition; spoken numbers converted to digits including Devanagari/Urdu numerals and Indian formats ("chaar lakh").
- Pilot never asks for sensitive credentials; chat must stay free of any secret values.
- User prefers credit-saving, additive-only changes: no rebuilds/refactors of unrelated functionality; final reports brief.

## Open questions & assumptions

- Live dictation and live Pilot conversations untested in a browser; speech recognition needs mic permission and works best in Chrome.
- Urdu RTL layout unverified in a real browser (form, results, and chat window).
- Actual language-switching UX untested; type check, lint, and production build pass.
- Marathi income label was corrected — other languages may have similar minor inaccuracies worth reviewing.