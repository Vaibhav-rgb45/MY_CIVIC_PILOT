import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from './i18n/languages';

const SPEECH_LOCALES: Partial<Record<LanguageCode, string>> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  ur: 'ur-IN',
};

export function useSpeechRecognition(language: LanguageCode, onResult: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [supported] = useState(
    () =>
      typeof window !== 'undefined' &&
      ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
  );
  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    if (!supported) return;
    const Ctor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new Ctor();
    recognition.lang = SPEECH_LOCALES[language] ?? 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1];
      const transcript: string = result?.[0]?.transcript ?? '';
      if (result?.isFinal && transcript.trim()) {
        onResultRef.current(transcript.trim());
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }, [language, supported]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  return { listening, supported, start, stop };
}

export function extractSpokenNumber(text: string): number | null {
  const normalized = text.replace(
    /[\u0966-\u096F\u06F0-\u06F9\u0660-\u0669]/g,
    (d) => {
      const code = d.charCodeAt(0);
      if (code >= 0x0966) return String(code - 0x0966);
      if (code >= 0x06f0) return String(code - 0x06f0);
      return String(code - 0x0660);
    }
  );
  const match = normalized.match(/\d+(?:\.\d+)?/);
  return match ? parseFloat(match[0]) : null;
}
