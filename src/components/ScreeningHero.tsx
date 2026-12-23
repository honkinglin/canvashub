import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { featuredIds, getBackgroundById } from '../backgrounds';
import CanvasBackground from './CanvasBackground';
import { loadRender, preloadRenders } from '../lib/effectLoader';
import { useReducedMotion } from '../lib/useReducedMotion';
import { getBackgroundLocalized, localeText } from '../i18n';
import { useUI, type Language } from '../ui/UIContext';
import type { BackgroundModule, ConfigRecord } from '../types';

const SLOT_MS = 9000;

const featured = featuredIds.map((id) => getBackgroundById(id)).filter(Boolean) as unknown as BackgroundModule<ConfigRecord>[];


/**
 * The home page's first screen: one effect running full-bleed behind the wordmark,
 * advancing through a short program. Hovering or focusing a title in the program shows
 * it while the pointer stays on the list; clicking one keeps it on screen.
 */
export default function ScreeningHero({ language, total }: { language: Language; total: number }) {
  const text = localeText[language];
  const { localPath } = useUI();
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const [pinned, setPinned] = useState(false);
  const [hovering, setHovering] = useState(false);
  // With reduced motion the program does not advance and each effect shows as a still.
  const held = pinned || hovering || reducedMotion;

  useEffect(() => {
    if (held) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % featured.length), SLOT_MS);
    return () => window.clearTimeout(timer);
  }, [index, held]);

  // Have the next one ready before its turn, but not ahead of the one on screen.
  useEffect(() => {
    loadRender(featured[index]).then(
      () => preloadRenders([featured[(index + 1) % featured.length]]),
      () => {}
    );
  }, [index]);

  const current = featured[index];
  const currentText = getBackgroundLocalized(language, current.id, current.name, current.description);


  return (
    <section className="screening relative isolate h-[100svh] min-h-[600px] overflow-hidden bg-black text-[#edebe6]">
      <div key={current.id} className="screening-frame absolute inset-0">
        <CanvasBackground
          config={current.defaultConfig}
          effect={current}
          pauseWhenOffscreen
          offscreenRootMargin="0px"
          still={reducedMotion}
        />
      </div>

      {/* Keeps the type legible over bright effects; only the lower part is darkened. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black via-black/70 to-transparent" />

      <div className="pointer-events-none relative flex h-full flex-col justify-end px-5 pb-8 md:px-10 md:pb-10">
        <h1 className="display-title select-none text-[clamp(5.5rem,19vw,17rem)] uppercase leading-[0.8]">
          <span className="block">Canvas</span>
          <span className="block">Hub</span>
        </h1>

        <div className="mt-6 grid gap-8 md:mt-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-end lg:gap-16">
          <div className="pointer-events-auto">
            <p className="max-w-[26rem] text-[17px] leading-snug text-[#edebe6]/85">
              {text.heroTagline.replace('{count}', String(total))}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
              <Link
                to={localPath(`/bg/${current.id}`)}
                className="rounded-[3px] bg-[#edebe6] px-4 py-2.5 font-medium text-black transition-colors hover:bg-white"
              >
                {text.heroOpen}
              </Link>
              <a href="#effects" className="text-[#edebe6]/80 underline-offset-4 transition-colors hover:text-white hover:underline">
                {text.heroBrowse}
              </a>
            </div>
          </div>

          <nav
            aria-label={text.heroPlaylist}
            className="pointer-events-auto lg:justify-self-end"
            onMouseEnter={() => {
              setHovering(true);
              preloadRenders(featured);
            }}
            onMouseLeave={() => setHovering(false)}
          >
            <ul className="flex flex-wrap gap-x-5 gap-y-2 lg:max-w-[40rem] lg:justify-end">
              {featured.map((bg, i) => {
                const localized = getBackgroundLocalized(language, bg.id, bg.name, bg.description);
                const active = i === index;
                return (
                  <li key={bg.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setIndex(i)}
                      onFocus={() => setIndex(i)}
                      onClick={() => {
                        setIndex(i);
                        setPinned(true);
                      }}
                      aria-current={active ? 'true' : undefined}
                      className={`display-title relative pb-1.5 text-[24px] font-bold tracking-wide transition-colors md:text-[30px] ${
                        active ? 'text-white' : 'text-white/45 hover:text-white/80'
                      }`}
                    >
                      {localized.name}
                      {/* Time left on the current title; full when the program is held. */}
                      <span className="absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-white/0">
                        {active && (
                          <span
                            key={`${bg.id}-${held}`}
                            className={`block h-full bg-white ${held ? 'w-full' : 'screening-progress'}`}
                            style={held ? undefined : { animationDuration: `${SLOT_MS}ms` }}
                          />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
        <p className="sr-only" aria-live="polite">
          {currentText.name}
        </p>
      </div>
    </section>
  );
}
