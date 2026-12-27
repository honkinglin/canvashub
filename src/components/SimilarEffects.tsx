import { Link } from 'react-router-dom';
import { getSimilarBackgrounds } from '../backgrounds';
import CanvasBackground from './CanvasBackground';
import { getBackgroundLocalized, localeText } from '../i18n';
import { useReducedMotion } from '../lib/useReducedMotion';
import { useUI } from '../ui/UIContext';
import type { BackgroundModule, ConfigRecord } from '../types';

/** Links to effects with a similar look, as small live previews that run only while in view. */
export default function SimilarEffects({ effectId, state }: { effectId: string; state: unknown }) {
  const { language, localPath } = useUI();
  const reducedMotion = useReducedMotion();
  const similar = getSimilarBackgrounds(effectId) as unknown as BackgroundModule<ConfigRecord>[];
  if (!similar.length) return null;

  return (
    <section aria-labelledby="similar-effects">
      <h2 id="similar-effects" className="mb-3 text-[13px] font-medium text-[var(--text-muted)]">
        {localeText[language].similarEffects}
      </h2>
      <ul className="grid grid-cols-2 gap-x-2 gap-y-3">
        {similar.map((bg) => (
          <li key={bg.id}>
            <Link to={localPath(`/bg/${bg.id}`)} state={state} className="group block rounded-[3px] text-[14px]">
              <span className="relative block aspect-[16/10] overflow-hidden rounded-[3px] bg-black">
                <CanvasBackground
                  config={bg.defaultConfig}
                  effect={bg}
                  autoplay={bg.interaction}
                  renderScale={4}
                  pauseWhenOffscreen
                  offscreenRootMargin="0px"
                  still={reducedMotion && 'until-hover'}
                />
              </span>
              <span className="mt-1.5 block truncate underline-offset-4 group-hover:underline">
                {getBackgroundLocalized(language, bg.id, bg.name, bg.description).name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
