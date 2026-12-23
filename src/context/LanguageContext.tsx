import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

export type Language = 'pt' | 'en';

const STORAGE_KEY = 'novaweb_site_lang';

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language, persist?: boolean) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readUrlLangParam(): Language | null {
  try {
    const param = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    if (param === 'en' || param === 'pt') return param;
  } catch {
    // Ignore URL parsing errors
  }
  return null;
}

function isDemoPathname(): boolean {
  try {
    return /^\/demo(\/|$)/.test(window.location.pathname);
  } catch {
    return false;
  }
}

function readInitialLanguage(): Language {
  const fromUrl = readUrlLangParam();
  if (fromUrl) return fromUrl;
  if (isDemoPathname()) return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'pt') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en-US' : 'pt-BR';
  }, [lang]);

  const setLang = useCallback((next: Language, persist = true) => {
    setLangState(next);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'pt' ? 'en' : 'pt';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
