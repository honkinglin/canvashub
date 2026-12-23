export type Language = 'zh' | 'en';

/** Chinese pages live under /zh/, English ones at the root. Paths here exclude the base URL. */
const ZH_PREFIX = /^\/zh(?=\/|$)/;

export const languageFromPath = (pathname: string): Language => (ZH_PREFIX.test(pathname) ? 'zh' : 'en');

/** The same page in the given language: localizePath('/bg/nebula', 'zh') is '/zh/bg/nebula'. */
export const localizePath = (pathname: string, language: Language) => {
  const bare = pathname.replace(ZH_PREFIX, '') || '/';
  return language === 'zh' ? `/zh${bare}` : bare;
};

// Holds only a language the visitor picked, never the detected one.
const LANGUAGE_KEY = 'canvashub-language-choice';
// Older versions saved their English default here on every first visit, so only 'zh' is a real choice.
const LEGACY_LANGUAGE_KEY = 'canvashub-language';

export const saveLanguageChoice = (language: Language) => localStorage.setItem(LANGUAGE_KEY, language);

/** The language picked earlier, or else the first of the browser's languages that the site is written in. */
const preferredLanguage = (): Language => {
  const saved = localStorage.getItem(LANGUAGE_KEY);
  if (saved === 'zh' || saved === 'en') return saved;
  if (localStorage.getItem(LEGACY_LANGUAGE_KEY) === 'zh') return 'zh';
  for (const tag of navigator.languages) {
    const language = tag.toLowerCase().split('-')[0];
    if (language === 'zh' || language === 'en') return language;
  }
  return 'en';
};

/**
 * Sends visitors who prefer Chinese from the bare home page to /zh/. Every other address,
 * a shared search or effect link included, opens in the language it was shared in.
 * Call it once, before the router starts.
 */
export const redirectHome = (base: string) => {
  const { pathname, search, hash } = window.location;
  if ((pathname === base || `${pathname}/` === base) && !search && !hash && preferredLanguage() === 'zh') {
    window.history.replaceState(null, '', `${base}zh/`);
  }
};
