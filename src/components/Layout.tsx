import { useEffect, useRef, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Github, Languages, MoonStar, Pause, Play, SunMedium } from 'lucide-react';
import { localeText } from '../i18n';
import { localizePath, saveLanguageChoice } from '../lib/locale';
import { setMotionPaused, useMotionPaused, useReducedMotion } from '../lib/useReducedMotion';
import { useUI, type Language } from '../ui/UIContext';

export default function Layout() {
  const { language, localPath, theme, toggleTheme } = useUI();
  const text = localeText[language];
  const location = useLocation();
  const isHome = localizePath(location.pathname, 'en') === '/';
  const [atTop, setAtTop] = useState(true);
  const overHero = isHome && atTop;

  const reducedMotion = useReducedMotion();
  const motionPaused = useMotionPaused();
  const paused = isHome ? reducedMotion : motionPaused;

  // A new page replaces what had focus and says nothing by itself, so move focus to its
  // content and read out its title. Switching language keeps the page, so it does not count.
  const mainRef = useRef<HTMLElement>(null);
  const page = localizePath(location.pathname, 'en');
  const shownPage = useRef(page);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    if (shownPage.current === page) return;
    shownPage.current = page;
    if (!document.activeElement || document.activeElement === document.body) mainRef.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => setAnnouncement(document.title), 300);
    return () => window.clearTimeout(timer);
  }, [page]);

  const skipToContent = () => {
    const target = isHome ? document.getElementById('effects') : mainRef.current;
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  };

  // On the home page the header floats transparently over the top of the screening hero
  // and turns solid as soon as the page scrolls, before it can run into the wordmark.
  useEffect(() => {
    if (!isHome) return;
    const update = () => setAtTop(window.scrollY < 24);
    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isHome]);

  const otherLanguage: Language = language === 'zh' ? 'en' : 'zh';
  const iconClass =
    'grid h-9 w-9 place-items-center rounded-[3px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-main)]';

  return (
    <div className="min-h-screen flex flex-col relative">
      <button
        type="button"
        onClick={skipToContent}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-[3px] focus:bg-[var(--text-main)] focus:px-4 focus:py-2.5 focus:text-[14px] focus:font-medium focus:text-[var(--bg-main)]"
      >
        {isHome ? text.skipToEffects : text.skipToContent}
      </button>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <header
        data-over-hero={overHero ? '' : undefined}
        className={`site-header top-0 z-50 w-full transition-colors duration-300 ${isHome ? 'fixed' : 'sticky'} ${
          overHero ? 'border-b border-transparent bg-transparent' : 'border-b border-[var(--line)] bg-[var(--topbar-bg)] backdrop-blur-xl'
        }`}
      >
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-5 md:px-10">
          <Link to={localPath('/')} className="flex items-center gap-2.5 text-[var(--text-main)]">
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" className="h-7 w-7 rounded-[3px]" />
            <span className="display-title text-[23px] font-bold sm:text-[26px] leading-none tracking-wide">CanvasHub</span>
          </Link>

          <nav className="-mr-2 flex items-center sm:gap-1">
            {/* Replaces the address, so the back button still leaves the page rather than undoing the switch. */}
            <Link
              to={{ ...location, pathname: localizePath(location.pathname, otherLanguage) }}
              replace
              state={location.state}
              hrefLang={otherLanguage}
              lang={otherLanguage === 'zh' ? 'zh-CN' : 'en'}
              onClick={() => saveLanguageChoice(otherLanguage)}
              aria-label={text.switchLanguage}
              title={text.switchLanguage}
              className={iconClass}
            >
              <Languages className="h-[18px] w-[18px]" />
            </Link>

            <button
              type="button"
              onClick={() => setMotionPaused(!paused)}
              aria-label={paused ? text.motionPlay : text.motionPause}
              title={paused ? text.motionPlay : text.motionPause}
              className={iconClass}
            >
              {paused ? <Play className="h-[18px] w-[18px]" /> : <Pause className="h-[18px] w-[18px]" />}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={text.navThemeToggle}
              title={theme === 'dark' ? text.themeDark : text.themeLight}
              className={iconClass}
            >
              {theme === 'dark' ? <MoonStar className="h-[18px] w-[18px]" /> : <SunMedium className="h-[18px] w-[18px]" />}
            </button>

            <a
              href="https://github.com/honkinglin/canvashub"
              target="_blank"
              rel="noreferrer"
              aria-label={text.navGithubLabel}
              title={text.navGithubLabel}
              className={iconClass}
            >
              <Github className="h-[18px] w-[18px]" />
            </a>
          </nav>
        </div>
      </header>

      <main ref={mainRef} tabIndex={-1} className="flex-1 relative outline-none">
        <Outlet />
      </main>
    </div>
  );
}
