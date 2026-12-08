import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from './auth';
import { DEFAULT_LANGUAGE, LANGUAGES, isLanguageCode, type LanguageCode } from './i18n/languages';
import { DICTIONARIES, en, type TranslationKey } from './i18n/dictionaries';

const GUEST_LANGUAGE_KEY = 'civic-copilot-guest-language';

interface LanguageContextValue {
  language: LanguageCode;
  dir: 'ltr' | 'rtl';
  setLanguage: (code: LanguageCode) => Promise<string | null>;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function readGuestLanguage(): LanguageCode {
  try {
    const stored = localStorage.getItem(GUEST_LANGUAGE_KEY);
    return isLanguageCode(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { user, profile, updateProfile } = useAuth();
  const [guestLanguage, setGuestLanguage] = useState<LanguageCode>(readGuestLanguage);

  // Signed-in users never write to the guest key, so their choice cannot leak to the next visitor on this browser.
  const profileLanguage = profile?.preferred_language;
  const language: LanguageCode = user
    ? (isLanguageCode(profileLanguage) ? profileLanguage : DEFAULT_LANGUAGE)
    : guestLanguage;
  const dir = LANGUAGES.find((option) => option.code === language)?.dir ?? 'ltr';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
  }, [language, dir]);

  const setLanguage = useCallback(async (code: LanguageCode) => {
    if (user) {
      const { error } = await updateProfile({ preferred_language: code });
      return error;
    }
    setGuestLanguage(code);
    try {
      localStorage.setItem(GUEST_LANGUAGE_KEY, code);
    } catch {
      // Storage unavailable: the choice applies to this visit only.
    }
    return null;
  }, [user, updateProfile]);

  const dictionary = DICTIONARIES[language] ?? en;
  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      let text: string = dictionary[key];
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          text = text.split(`{${k}}`).join(String(v));
        }
      }
      return text;
    },
    [dictionary]
  );

  const value = useMemo(
    () => ({ language, dir, setLanguage, t }),
    [language, dir, setLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
