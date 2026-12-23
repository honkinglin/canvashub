/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { languageFromPath, localizePath, type Language } from '../lib/locale';

export type { Language };
export type ThemeMode = 'light' | 'dark';

interface UIContextValue {
  /** Set by the address: /zh/... is Chinese, anything else English. */
  language: Language;
  /** Turns an in-app path such as '/bg/nebula' into its address in the current language. */
  localPath: (path: string) => string;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const UIContext = createContext<UIContextValue | null>(null);

const THEME_KEY = 'canvashub-theme';

const getInitialTheme = (): ThemeMode => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  // Effects are designed for dark backdrops, so the gallery starts dark unless the visitor picks light.
  return 'dark';
};

export function UIProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const language = languageFromPath(location.pathname);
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

  // Back and forward can reach entries from before the visitor switched language; keep the current one.
  const currentLanguage = useRef(language);
  useLayoutEffect(() => {
    if (navigationType === 'POP' && language !== currentLanguage.current) {
      const pathname = localizePath(location.pathname, currentLanguage.current);
      navigate({ ...location, pathname }, { replace: true, state: location.state });
      return;
    }
    currentLanguage.current = language;
  }, [language, location, navigate, navigationType]);

  const value = useMemo<UIContextValue>(
    () => ({
      language,
      theme,
      localPath: (path) => localizePath(path, language),
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
    }),
    [language, theme]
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
