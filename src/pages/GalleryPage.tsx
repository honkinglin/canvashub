import { useMemo, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MousePointer2, MousePointerClick, Shuffle, Sparkles } from 'lucide-react';
import { backgrounds } from '../backgrounds';
import CanvasBackground from '../components/CanvasBackground';
import { useReducedMotion } from '../lib/useReducedMotion';
import ScreeningHero from '../components/ScreeningHero';
import { categoryLabels, costLabels, getBackgroundLocalized, interactionLabels, localeText } from '../i18n';
import { useUI } from '../ui/UIContext';
import type { CanvasRenderFunction, ConfigRecord, EffectCategory, EffectCost, EffectInteraction } from '../types';

const CATEGORY_ORDER: EffectCategory[] = ['gradient', 'particles', 'fireworks', 'nature', 'lines', 'geometry', 'pixel', 'text', 'space'];
const INTERACTION_ORDER: EffectInteraction[] = ['none', 'hover', 'click'];

const INTERACTION_ICON = {
  none: Sparkles,
  hover: MousePointer2,
  click: MousePointerClick,
} satisfies Record<EffectInteraction, unknown>;

const COST_LEVEL: Record<EffectCost, number> = { low: 1, medium: 2, high: 3 };

const isCategory = (value: string | null): value is EffectCategory =>
  CATEGORY_ORDER.includes(value as EffectCategory);
const isInteraction = (value: string | null): value is EffectInteraction =>
  INTERACTION_ORDER.includes(value as EffectInteraction);

function Filter({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`shrink-0 inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-[14px] transition-colors ${
        active
          ? 'bg-[var(--text-main)] text-[var(--bg-main)]'
          : 'text-[var(--text-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]'
      }`}
    >
      {children}
    </button>
  );
}

/** Three short bars, as many lit as the effect's cost level. */
function CostMark({ cost, label }: { cost: EffectCost; label: string }) {
  return (
    <span className="inline-flex items-end gap-[2px]" title={label} aria-label={label} role="img">
      {[1, 2, 3].map((bar) => (
        <span
          key={bar}
          className={`w-[3px] ${bar <= COST_LEVEL[cost] ? 'bg-white' : 'bg-white/25'}`}
          style={{ height: 3 + bar * 3 }}
        />
      ))}
    </span>
  );
}

export default function GalleryPage() {
  const { language } = useUI();
  const text = localeText[language];
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const reducedMotion = useReducedMotion();

  const categoryParam = params.get('category');
  const interactionParam = params.get('interaction');
  const category = isCategory(categoryParam) ? categoryParam : null;
  const interaction = isInteraction(interactionParam) ? interactionParam : null;
  const lightOnly = params.get('light') === '1';

  const setFilter = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const categoryCounts = useMemo(() => {
    const counts = new Map<EffectCategory, number>();
    for (const bg of backgrounds) counts.set(bg.category, (counts.get(bg.category) ?? 0) + 1);
    return counts;
  }, []);

  const visible = backgrounds.filter(
    (bg) =>
      (!category || bg.category === category) &&
      (!interaction || bg.interaction === interaction) &&
      (!lightOnly || bg.cost === 'low')
  );

  const goRandom = () => {
    const pool = visible.length ? visible : backgrounds;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    navigate(`/bg/${pick.id}`);
  };

  return (
    <div className="pb-px">
      <ScreeningHero language={language} total={backgrounds.length} />

      <div id="effects" className="sticky top-16 z-40 scroll-mt-16 border-b border-[var(--line)] bg-[var(--topbar-bg)] backdrop-blur-xl">
        <div className="flex flex-col gap-1 px-3 py-2 md:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="scroll-fade -mx-3 flex gap-0.5 overflow-x-auto pl-3 pr-8 no-scrollbar lg:pr-3">
            <Filter active={!category} onClick={() => setFilter('category', null)}>
              {text.filterAll}
              <sup className="text-[10px] opacity-60">{backgrounds.length}</sup>
            </Filter>
            {CATEGORY_ORDER.filter((key) => categoryCounts.has(key)).map((key) => (
              <Filter key={key} active={category === key} onClick={() => setFilter('category', category === key ? null : key)}>
                {categoryLabels[language][key]}
                <sup className="text-[10px] opacity-60">{categoryCounts.get(key)}</sup>
              </Filter>
            ))}
          </div>
          <div className="scroll-fade -mx-3 flex items-center gap-0.5 overflow-x-auto pl-3 pr-8 no-scrollbar lg:pr-3">
            {INTERACTION_ORDER.map((key) => {
              const Icon = INTERACTION_ICON[key];
              return (
                <Filter
                  key={key}
                  active={interaction === key}
                  onClick={() => setFilter('interaction', interaction === key ? null : key)}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {interactionLabels[language][key]}
                </Filter>
              );
            })}
            <span className="mx-2 h-4 w-px shrink-0 bg-[var(--line)]" />
            <Filter active={lightOnly} onClick={() => setFilter('light', lightOnly ? null : '1')} title={text.filterLightOnlyHint}>
              {text.filterLightOnly}
            </Filter>
            <span className="mx-2 h-4 w-px shrink-0 bg-[var(--line)]" />
            <button
              type="button"
              onClick={goRandom}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-[14px] text-[var(--text-main)] transition-colors hover:bg-[var(--surface-soft)]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              {text.randomEffect}
            </button>
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="px-5 py-28 text-center">
          <p className="text-[var(--text-muted)]">{text.noResults}</p>
          <button
            type="button"
            onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}
            className="mt-4 rounded-[3px] bg-[var(--text-main)] px-4 py-2 text-sm font-medium text-[var(--bg-main)]"
          >
            {text.resetFilters}
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-[2px] pt-[2px] sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {visible.map((bg) => {
            const localized = getBackgroundLocalized(language, bg.id, bg.name, bg.description);
            const InteractionIcon = INTERACTION_ICON[bg.interaction];
            return (
              <li key={bg.id}>
                <Link
                  to={`/bg/${bg.id}`}
                  className="group relative block aspect-[16/11] overflow-hidden bg-black text-white outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                >
                  <CanvasBackground
                    config={bg.defaultConfig as ConfigRecord}
                    renderFn={bg.render as CanvasRenderFunction<ConfigRecord>}
                    autoplay={bg.interaction}
                    renderScale={2}
                    pauseWhenOffscreen
                    still={reducedMotion && 'until-hover'}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-4 pb-3.5">
                    <div className="min-w-0">
                      <h2 className="display-title truncate text-[30px] font-bold leading-none tracking-wide">{localized.name}</h2>
                      <p className="mt-1.5 line-clamp-1 max-h-0 text-[13px] text-white/75 opacity-0 transition-all duration-300 group-hover:max-h-6 group-hover:opacity-100 group-focus-visible:max-h-6 group-focus-visible:opacity-100">
                        {localized.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 pb-1 text-white/80">
                      <span title={interactionLabels[language][bg.interaction]} aria-label={interactionLabels[language][bg.interaction]} role="img">
                        <InteractionIcon className="h-4 w-4" />
                      </span>
                      <CostMark cost={bg.cost} label={costLabels[language][bg.cost]} />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
