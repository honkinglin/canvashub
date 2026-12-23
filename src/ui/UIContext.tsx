/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'zh' | 'en';
export type ThemeMode = 'light' | 'dark';

interface UIContextValue {
  language: Language;
  theme: ThemeMode;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const UIContext = createContext<UIContextValue | null>(null);

// Holds only a language the visitor picked, never the detected one.
const LANGUAGE_KEY = 'canvashub-language-choice';
// Older versions saved their English default here on every first visit, so only 'zh' is a real choice.
const LEGACY_LANGUAGE_KEY = 'canvashub-language';
const THEME_KEY = 'canvashub-theme';

/** The first of the browser's preferred languages that the site is written in. */
const detectLanguage = (): Language => {
  for (const tag of navigator.languages) {
    const base = tag.toLowerCase().split('-')[0];
    if (base === 'zh' || base === 'en') return base;
  }
  return 'en';
};

const getInitialLanguage = (): Language => {
  const saved = localStorage.getItem(LANGUAGE_KEY);
  if (saved === 'zh' || saved === 'en') return saved;
  if (localStorage.getItem(LEGACY_LANGUAGE_KEY) === 'zh') return 'zh';
  return detectLanguage();
};

const getInitialTheme = (): ThemeMode => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  // Effects are designed for dark backdrops, so the gallery starts dark unless the visitor picks light.
  return 'dark';
};

export function UIProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  }, [language]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const setLanguage = useCallback((next: Language) => {
    localStorage.setItem(LANGUAGE_KEY, next);
    setLanguageState(next);
  }, []);

  const value = useMemo<UIContextValue>(
    () => ({
      language,
      theme,
      setLanguage,
      toggleLanguage: () => setLanguage(language === 'zh' ? 'en' : 'zh'),
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
    }),
    [language, setLanguage, theme]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within UIProvider');
  }
  return context;
}
