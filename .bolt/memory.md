# Project memory

## Product intent & audience

- Multilingual eligibility-checker app "Civic Copilot" (Vite + React) targeting Indian users: eligibility form → results/report flow with progress steps; additional screens include Hero, Dashboard, SchemeSearch, Header.
- Four active languages: English, Hindi, Marathi, Urdu (Urdu implies RTL support needs).
- Voice dictation on the eligibility form: mic buttons on name, age, income, family size, girl-child age, and land area fields; listens in the currently selected header language.
- Source code lives in a public GitHub repo (Vaibhav-rgb45/MY_CIVIC_PILOT); user cares about keeping secrets out of it.

## Brand personality & voice

- Supportive, plain-language tone; "good-news" / "no-match" messaging for results.
- Date and step progress localized ("Step 2 of 5", calendar formats per language).
- Voice control labels ("Dictate your answer by voice" / "Listening…") translated in all four languages.

## Visual design & UX direction

- Progress indicator on the form (step count + percent complete).
- Mic button beside dictatable fields; pulses red while listening as recording indicator; hidden entirely on browsers without speech recognition (graceful degradation, nothing breaks).
- Results panel with summary counts, filter buttons, and a category dropdown; disclaimer footer.
- Per-language possessive/name formatting kept language-neutral to ease translation.

## Decisions, constraints & rationale

- Custom lightweight i18n: single translation function with placeholder interpolation; per-language dictionaries (~80+ phrases each) rather than an i18n library; voice phrases added to all four dictionaries.
- Dictionary edits anchored to unique neighboring lines to avoid ambiguity in shared text (e.g., duplicate anchors between Hindi and Marathi).
- Browser-based speech recognition (no extra packages, consistent with `.bolt/prompt` package restraint); spoken numbers converted to digits, including Devanagari and Urdu numerals and spoken Indian formats (e.g. "chaar lakh").
- Localized dates render per selected language's calendar format.
- No secrets in the `.bolt` folder (only tool on/off flags); verified safe for public repo. User opted to keep repo public.

## Open questions & assumptions

- Live dictation untested; speech recognition works best in Chrome and requires microphone permission on first use — needs verification in preview.
- Urdu RTL layout on the form and results screens is unverified in a real browser.
- Actual language-switching UX untested; type check, lint, and production build pass.
- Marathi income label was corrected — other languages may have similar minor inaccuracies worth reviewing.