# Project memory

## Product intent & audience

- Civic Copilot: government scheme eligibility/finder app; users check eligibility, browse schemes, manage profiles.
- Existing vite-react app; primary audience is Indian users across many Indian language communities (15 target languages). Feature focus: per-user multilingual support.
- User is credit-conscious: values minimal changes, reuse of existing code, honest status reporting over claiming completion.

## Brand personality & voice

- Trustworthy, transparent, civic-service tone; prefers honest status reports (e.g., marking languages PARTIAL/English-only) over overclaiming.

## Visual design & UX direction

- Header hosts a native-script language dropdown (native name shown per language, e.g., हिन्दी, اردو); must work on desktop and mobile.
- Urdu switches layout to right-to-left automatically.
- English is the default fallback; untranslated languages display a labeled English fallback in the menu rather than broken text.

## Decisions, constraints & rationale

- Existing language scaffolding reused: language provider mounted, header selector functional; dictionaries pattern of translation files per language.
- 4 languages have full dictionaries (English, Hindi, Marathi, Urdu); 11 exist only as menu labels marked "Interface in English": Telugu, Kannada, Tamil, Bengali, Gujarati, Malayalam, Punjabi, Odia, Assamese, Sanskrit, Kashmiri.
- Guest language preference stored locally; signed-in users' preference persisted to Supabase user profile (per-account isolation); restore on login, guests never write to auth preference.
- App has no AI assistant — eligibility is rule-based, so AI-response translation is not applicable.
- Build and type checks pass; no browser/runtime testing has been done (persistence and RTL verified at code/database level only).

## Open questions & assumptions

- Whether to generate the 11 missing full dictionaries (large credit expense) or ship with 4 working languages and honest fallback labels — awaiting user decision.
- Untranslated screens still English-only: StepForm, ResultsPanel, SchemeSearch, Dashboard, ForgotPassword, PrivacyNotice.
- RTL rendering and preference persistence not yet visually/runtime verified in a browser.
- Whether Supabase profile schema changes (if any) were needed for the preference field should be confirmed if profile storage is revisited.