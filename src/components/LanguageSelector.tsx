import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Languages } from 'lucide-react';
import { LANGUAGES, type LanguageCode } from '../lib/i18n/languages';
import { hasTranslation } from '../lib/i18n/dictionaries';
import { useLanguage } from '../lib/language';

export default function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((option) => option.code === language) ?? LANGUAGES[0];

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const choose = async (code: LanguageCode) => {
    setOpen(false);
    if (code === language) return;
    setSaving(true);
    setError(null);
    const saveError = await setLanguage(code);
    setSaving(false);
    if (saveError) setError(t('lang.saveError'));
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={saving}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('nav.language')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 border-2 border-slate-200 hover:border-slate-300 rounded-xl px-3 py-2 transition-colors disabled:opacity-60"
      >
        <Languages className="w-4 h-4 text-blue-700" />
        <span lang={current.code} className="max-w-[72px] truncate">{current.native}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('nav.language')}
          className="absolute right-0 top-full mt-2 w-64 max-h-96 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-50"
        >
          {LANGUAGES.map((option) => {
            const selected = option.code === language;
            return (
              <li key={option.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  lang={option.code}
                  dir={option.dir}
                  onClick={() => choose(option.code)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                    selected ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold">{option.native}</span>
                    <span className="text-xs text-slate-400">
                      {option.name}
                      {!hasTranslation(option.code) && <span className="ml-1.5 text-slate-400">· {t('lang.englishOnly')}</span>}
                    </span>
                  </span>
                  {selected && <Check className="w-4 h-4 text-blue-700 flex-shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p role="alert" className="absolute right-0 top-full mt-1 text-xs text-red-600 whitespace-nowrap">{error}</p>
      )}
    </div>
  );
}
