import { useEffect, useRef, useState } from 'react';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/language';
import { getPilotAnswer, pilotPickSchemeNames, type PilotAnswer } from '../lib/pilot';
import type { Scheme, AppView } from '../types';

interface Message {
  role: 'user' | 'pilot';
  text: string;
  schemeName?: string;
  officialUrl?: string;
  cta?: 'form' | 'picker';
}

interface PilotChatProps {
  onNavigate: (view: AppView) => void;
}

const QUICK_KEYS = ['pilot.q.check', 'pilot.q.apply', 'pilot.q.documents', 'pilot.q.who'] as const;

export default function PilotChat({ onNavigate }: PilotChatProps) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || schemes.length > 0 || loadError) return;
    let cancelled = false;
    setLoadError(false);
    supabase
      .from('schemes')
      .select(`*, category:scheme_categories(id, name, slug, icon_name, color)`)
      .eq('is_active', true)
      .then(
        ({ data, error }) => {
          if (cancelled) return;
          if (error || !data || data.length === 0) {
            setLoadError(true);
            return;
          }
          setSchemes(data as Scheme[]);
        },
      );
    return () => {
      cancelled = true;
    };
  }, [open, schemes.length, loadError]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking, open]);

  const greeting: Message = {
    role: 'pilot',
    text: t('pilot.welcome', { examples: pilotPickSchemeNames(schemes) }),
  };

  const answerToMessages = (answer: PilotAnswer): Message => {
    if (answer.showFormButton) {
      return { role: 'pilot', text: t('pilot.checkForm') , cta: 'form' };
    }
    if (answer.showSchemePicker) {
      return {
        role: 'pilot',
        text: t(answer.lines.length ? 'pilot.whichScheme' : 'pilot.noSchemeFound', {
          examples: pilotPickSchemeNames(schemes),
        }),
        cta: 'picker',
      };
    }
    return {
      role: 'pilot',
      text: answer.lines.join('\n'),
      schemeName: answer.scheme?.short_name,
      officialUrl: answer.scheme?.official_url,
    };
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || thinking) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setThinking(true);
    window.setTimeout(() => {
      if (schemes.length === 0) {
        setMessages((m) => [...m, { role: 'pilot', text: t('pilot.error') }]);
        setThinking(false);
        return;
      }
      const answer = getPilotAnswer(schemes, text, language);
      setMessages((m) => [...m, answerToMessages(answer)]);
      setThinking(false);
    }, 350);
  };

  const quickClick = (key: typeof QUICK_KEYS[number]) => {
    const question = t(key);
    const map: Record<string, string> = {
      [t('pilot.q.check')]: 'check eligibility',
      [t('pilot.q.apply')]: 'how to apply',
      [t('pilot.q.documents')]: 'required documents',
      [t('pilot.q.who')]: 'who can apply',
    };
    send(map[question] ?? question);
  };

  const dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={t('pilot.open')}
          className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-blue-700 hover:bg-blue-800 text-white shadow-xl shadow-blue-700/30 flex items-center justify-center transition-all hover:scale-105"
        >
          <Bot className="w-7 h-7" />
        </button>
      )}

      {open && (
        <div
          dir={dir}
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          style={{ height: 'min(70vh, 560px)' }}
        >
          <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2 text-white">
              <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <p className="font-bold text-sm leading-tight">Pilot</p>
                <p className="text-blue-200 text-[11px] leading-tight">{t('pilot.subtitle')}</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label={t('pilot.close')} className="text-blue-100 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-slate-50">
            <MessageBubble
              message={messages.length === 0 ? greeting : messages[0]}
              t={t}
              onNavigate={onNavigate}
              onPick={() => onNavigate('browse')}
              dir={dir}
            />
            {messages.slice(1).map((m, i) => (
              <MessageBubble key={i} message={m} t={t} onNavigate={onNavigate} onPick={() => onNavigate('browse')} dir={dir} />
            ))}
            {thinking && (
              <div className="flex gap-2 items-center text-slate-400 text-xs px-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.15s' }} />
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0.3s' }} />
                {t('pilot.thinking')}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="px-3 pt-2 pb-1 flex flex-wrap gap-1.5 flex-shrink-0 bg-white border-t border-slate-100">
            {QUICK_KEYS.map((key) => (
              <button
                key={key}
                onClick={() => quickClick(key)}
                disabled={thinking}
                className="text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors disabled:opacity-40"
              >
                {t(key)}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="p-3 flex items-center gap-2 flex-shrink-0 bg-white"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('pilot.placeholder')}
              className="flex-1 border-2 border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-blue-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              aria-label={t('pilot.send')}
              className="w-10 h-10 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white flex items-center justify-center transition-colors flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <p className="px-3 pb-2 text-[10px] text-slate-400 bg-white flex-shrink-0">{t('pilot.disclaimer')}</p>
        </div>
      )}
    </>
  );
}

function MessageBubble({
  message,
  t,
  onNavigate,
  onPick,
  dir,
}: {
  message: Message;
  t: (key: never) => string;
  onNavigate: (v: AppView) => void;
  onPick: () => void;
  dir: string;
}) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
          isUser
            ? 'bg-blue-700 text-white rounded-br-sm'
            : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm'
        }`}
      >
        {message.text}
        {message.officialUrl && (
          <a
            href={message.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 underline"
          >
            {t('pilot.officialLink' as never)}
          </a>
        )}
        {message.cta === 'form' && (
          <button
            onClick={() => onNavigate('form')}
            className="mt-2 w-full text-xs font-semibold bg-green-700 hover:bg-green-800 text-white rounded-lg px-3 py-2 transition-colors"
          >
            {t('pilot.goForm' as never)}
          </button>
        )}
        {message.cta === 'picker' && (
          <button
            onClick={onPick}
            className={`mt-2 text-xs font-semibold text-blue-700 hover:text-blue-800 underline ${dir === 'rtl' ? 'block' : ''}`}
          >
            {t('pilot.browseAll' as never)}
          </button>
        )}
      </div>
    </div>
  );
}
