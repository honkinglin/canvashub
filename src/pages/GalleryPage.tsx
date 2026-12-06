import { useMemo, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Feather, MousePointer2, MousePointerClick, Shuffle, Sparkles } from 'lucide-react';
import { backgrounds } from '../backgrounds';
import CanvasBackground from '../components/CanvasBackground';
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

const COST_BARS: Record<EffectCost, number> = { low: 1, medium: 2, high: 3 };
const COST_COLOR: Record<EffectCost, string> = {
  low: 'bg-emerald-400',
  medium: 'bg-amber-400',
  high: 'bg-rose-400',
};

const isCategory = (value: string | null): value is EffectCategory =>
  CATEGORY_ORDER.includes(value as EffectCategory);
const isInteraction = (value: string | null): value is EffectInteraction =>
  INTERACTION_ORDER.includes(value as EffectInteraction);

function Chip({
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
      className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] transition-colors ${
        active
          ? 'border-transparent bg-[var(--text-main)] text-[var(--bg-main)]'
          : 'border-[var(--surface-border)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--text-muted)]'
      }`}
    >
      {children}
    </button>
  );
}

function CostMeter({ cost, label }: { cost: EffectCost; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={`w-[3px] rounded-full ${bar <= COST_BARS[cost] ? COST_COLOR[cost] : 'bg-[var(--surface-border)]'}`}
            style={{ height: 4 + bar * 3 }}
          />
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}

export default function GalleryPage() {
  const { language } = useUI();
  const text = localeText[language];
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const categoryParam = params.get('category');
  const interactionParam = params.get('interaction');
  const category = isCategory(categoryParam) ? categoryParam : null;
  const interaction = isInteraction(interactionParam) ? interactionParam : null;
  const lightOnly = params.get('light') === '1';

  const setFilter = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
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
    <div className="pb-20">
      <section className="container mx-auto px-4 pt-10 md:pt-14 pb-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className={`font-mono text-[11px] text-[var(--text-muted)] ${language === 'en' ? 'uppercase tracking-[0.18em]' : 'tracking-wide'}`}>
              {backgrounds.length} {text.galleryEyebrow}
            </p>
            <h1 className="display-title mt-3 text-3xl md:text-[44px] leading-[1.1] text-[var(--text-main)]">
              {text.galleryTitle}
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-muted)]">{text.gallerySubtitle}</p>
          </div>
          <button
            type="button"
            onClick={goRandom}
            className="self-start md:self-auto inline-flex items-center gap-2 rounded-full bg-[var(--accent-strong)] px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
          >
            <Shuffle className="h-4 w-4" />
            {text.randomEffect}
          </button>
        </div>
      </section>

      <div className="sticky top-16 z-40 border-y border-[var(--surface-border)] bg-[var(--topbar-bg)] backdrop-blur-xl">
        <div className="container mx-auto px-4 py-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 px-4 flex gap-2 overflow-x-auto no-scrollbar">
            <Chip active={!category} onClick={() => setFilter('category', null)}>
              {text.filterAll}
              <span className="font-mono text-[11px] opacity-60">{backgrounds.length}</span>
            </Chip>
            {CATEGORY_ORDER.filter((key) => categoryCounts.has(key)).map((key) => (
              <Chip key={key} active={category === key} onClick={() => setFilter('category', category === key ? null : key)}>
                {categoryLabels[language][key]}
                <span className="font-mono text-[11px] opacity-60">{categoryCounts.get(key)}</span>
              </Chip>
            ))}
          </div>
          <div className="-mx-4 px-4 flex gap-2 overflow-x-auto no-scrollbar">
            {INTERACTION_ORDER.map((key) => {
              const Icon = INTERACTION_ICON[key];
              return (
                <Chip
                  key={key}
                  active={interaction === key}
                  onClick={() => setFilter('interaction', interaction === key ? null : key)}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {interactionLabels[language][key]}
                </Chip>
              );
            })}
            <span className="mx-1 w-px shrink-0 self-stretch bg-[var(--surface-border)]" />
            <Chip active={lightOnly} onClick={() => setFilter('light', lightOnly ? null : '1')} title={text.filterLightOnlyHint}>
              <Feather className="h-3.5 w-3.5" />
              {text.filterLightOnly}
            </Chip>
          </div>
        </div>
      </div>

      <section className="container mx-auto px-4 pt-8">
        {visible.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-[var(--text-muted)]">{text.noResults}</p>
            <button
              type="button"
              onClick={() => setParams(new URLSearchParams(), { replace: true })}
              className="mt-4 text-sm font-medium text-[var(--accent-strong)] hover:underline"
            >
              {text.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((bg, index) => {
              const localized = getBackgroundLocalized(language, bg.id, bg.name, bg.description);
              const InteractionIcon = INTERACTION_ICON[bg.interaction];
              return (
                <Link
                  key={bg.id}
                  to={`/bg/${bg.id}`}
                  className="group reveal block outline-none"
                  style={{ animationDelay: `${Math.min(index, 9) * 45}ms` }}
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#05070f] ring-1 ring-[var(--surface-border)] transition duration-300 group-hover:ring-2 group-hover:ring-[var(--accent-strong)] group-focus-visible:ring-2 group-focus-visible:ring-[var(--accent-strong)]">
                    <CanvasBackground
                      config={bg.defaultConfig as ConfigRecord}
                      renderFn={bg.render as CanvasRenderFunction<ConfigRecord>}
                      autoplay={bg.interaction}
                      renderScale={2}
                      pauseWhenOffscreen
                    />
                    <span className="pointer-events-none absolute right-3 top-3 inline-flex translate-y-1 items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white opacity-0 backdrop-blur transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                      {text.openEffect}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="truncate font-medium text-[var(--text-main)] transition-colors group-hover:text-[var(--accent-strong)]">
                        {localized.name}
                      </h2>
                      <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1" title={interactionLabels[language][bg.interaction]}>
                          <InteractionIcon className="h-3.5 w-3.5" />
                          {interactionLabels[language][bg.interaction]}
                        </span>
                        <CostMeter cost={bg.cost} label={costLabels[language][bg.cost]} />
                      </div>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[13px] text-[var(--text-muted)]">{localized.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
