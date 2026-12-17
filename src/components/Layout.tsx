import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Github, MoonStar, SunMedium } from 'lucide-react';
import { localeText } from '../i18n';
import { useUI } from '../ui/UIContext';

export default function Layout() {
  const { language, setLanguage, theme, toggleTheme } = useUI();
  const text = localeText[language];
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [atTop, setAtTop] = useState(true);
  const overHero = isHome && atTop;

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

  const toggleClass = (active: boolean) =>
    `px-1.5 py-2 sm:py-1 transition-colors ${active ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'}`;

  return (
    <div className="min-h-screen flex flex-col relative">
      <header
        data-over-hero={overHero ? '' : undefined}
        className={`site-header top-0 z-50 w-full transition-colors duration-300 ${isHome ? 'fixed' : 'sticky'} ${
          overHero ? 'border-b border-transparent bg-transparent' : 'border-b border-[var(--line)] bg-[var(--topbar-bg)] backdrop-blur-xl'
        }`}
      >
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-5 md:px-10">
          <Link to="/" className="flex items-center gap-2.5 text-[var(--text-main)]">
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" className="h-7 w-7 rounded-[3px]" />
            <span className="display-title text-[23px] font-bold sm:text-[26px] leading-none tracking-wide">CanvasHub</span>
          </Link>

          <nav className="flex items-center gap-1 text-[14px] sm:gap-3 md:gap-5">
            <div className="flex items-center" role="group" aria-label={text.navLanguageToggle}>
              <button onClick={() => setLanguage('zh')} aria-pressed={language === 'zh'} className={toggleClass(language === 'zh')}>
                {text.langZh}
              </button>
              <span className="text-[var(--text-muted)]" aria-hidden>
                /
              </span>
              <button onClick={() => setLanguage('en')} aria-pressed={language === 'en'} className={toggleClass(language === 'en')}>
                {text.langEn}
              </button>
            </div>

            <button
              onClick={toggleTheme}
              aria-label={text.navThemeToggle}
              title={theme === 'dark' ? text.themeDark : text.themeLight}
              className="p-2 text-[var(--text-muted)] transition-colors hover:text-[var(--text-main)] sm:p-1"
            >
              {theme === 'dark' ? <MoonStar className="h-4 w-4" /> : <SunMedium className="h-4 w-4" />}
            </button>

            <a
              href="https://github.com/honkinglin/canvashub"
              target="_blank"
              rel="noreferrer"
              aria-label={text.navGithubLabel}
              className="p-2 text-[var(--text-muted)] transition-colors hover:text-[var(--text-main)] sm:p-1"
            >
              <Github className="h-[18px] w-[18px]" />
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1 relative">
        <Outlet />
      </main>
    </div>
  );
}
