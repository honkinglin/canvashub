import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, Heart, MousePointer2, MousePointerClick, Search, Shuffle, Sparkles, Sun, X } from 'lucide-react';
import { backgrounds } from '../backgrounds';
import BrandColorInput from '../components/BrandColorInput';
import CanvasBackground from '../components/CanvasBackground';
import FavoriteButton from '../components/FavoriteButton';
import { useFavorites } from '../lib/favorites';
import { lightLook, lookConfig, lookFromGallery, lookSearch } from '../lib/galleryLook';
import { useReducedMotion } from '../lib/useReducedMotion';
import { loadDetailPage } from './loadDetailPage';
import ScreeningHero from '../components/ScreeningHero';
import { categoryLabels, costLabels, getBackgroundLocalized, interactionLabels, localeText } from '../i18n';
import { useUI } from '../ui/UIContext';
import type { BackgroundModule, ConfigRecord, EffectCategory, EffectCost, EffectInteraction } from '../types';

const CATEGORY_ORDER: EffectCategory[] = ['gradient', 'particles', 'fireworks', 'nature', 'lines', 'geometry', 'pixel', 'text', 'space'];
const INTERACTION_ORDER: EffectInteraction[] = ['none', 'hover', 'click'];

const INTERACTION_ICON = {
  none: Sparkles,
  hover: MousePointer2,
  click: MousePointerClick,
} satisfies Record<EffectInteraction, unknown>;

type Sort = 'new' | 'light';
const isSort = (value: string | null): value is Sort => value === 'new' || value === 'light';

const COST_LEVEL: Record<EffectCost, number> = { low: 1, medium: 2, high: 3 };

/** Ties keep the order of the registry, which is the featured order. */
const SORTED: Record<Sort, typeof backgrounds> = {
  new: [...backgrounds].sort((a, b) => b.added.localeCompare(a.added)),
  light: [...backgrounds].sort((a, b) => COST_LEVEL[a.cost] - COST_LEVEL[b.cost]),
};

/** Lowercased text each effect can be found by, in both languages. */
const SEARCH_TEXT = new Map(
  backgrounds.map((bg) => {
    const zh = getBackgroundLocalized('zh', bg.id, bg.name, bg.description);
    return [
      bg.id,
      [
        bg.id.replace(/-/g, ' '),
        bg.name,
        bg.description,
        zh.name,
        zh.description,
        categoryLabels.en[bg.category],
        categoryLabels.zh[bg.category],
      ]
        .join('\n')
        .toLowerCase(),
    ];
  })
);

const matchesQuery = (id: string, terms: string[]) => {
  const haystack = SEARCH_TEXT.get(id) ?? '';
  return terms.every((term) => haystack.includes(term));
};

const all = backgrounds as unknown as BackgroundModule<ConfigRecord>[];

const HAS_LIGHT_LOOK = new Set(all.filter(lightLook).map((bg) => bg.id));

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
  const { language, localPath } = useUI();
  const text = localeText[language];

  useEffect(() => {
    document.title = text.siteTitle;
  }, [text.siteTitle]);

  // Most visits go on to an effect, so fetch that page once this one has settled.
  useEffect(() => {
    const timer = window.setTimeout(() => loadDetailPage().catch(() => {}), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const reducedMotion = useReducedMotion();

  const categoryParam = params.get('category');
  const interactionParam = params.get('interaction');
  const category = isCategory(categoryParam) ? categoryParam : null;
  const interaction = isInteraction(interactionParam) ? interactionParam : null;
  const sortParam = params.get('sort');
  const sort = isSort(sortParam) ? sortParam : null;
  const { brand, light } = lookFromGallery(params);
  const lightOnly = params.get('light') === '1';
  const favoritesOnly = params.get('fav') === '1';
  const favorites = useFavorites();
  const favoriteCount = backgrounds.filter((bg) => favorites.has(bg.id)).length;

  // The input keeps its own state so typing (and IME composition) never waits
  // on a route update; the URL follows it so a search can be shared.
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const searchRef = useRef<HTMLInputElement>(null);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const setFilter = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  useEffect(() => {
    const trimmed = query.trim();
    if ((params.get('q') ?? '') === trimmed) return;
    const next = new URLSearchParams(params);
    if (trimmed) next.set('q', trimmed);
    else next.delete('q');
    setParams(next, { replace: true, preventScrollReset: true });
  }, [query, params, setParams]);

  // "/" jumps to the search box, as on many sites, unless the user is typing.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = new Map<EffectCategory, number>();
    for (const bg of backgrounds) counts.set(bg.category, (counts.get(bg.category) ?? 0) + 1);
    return counts;
  }, []);

  const visible = (sort ? SORTED[sort] : backgrounds).filter(
    (bg) =>
      (!category || bg.category === category) &&
      (!interaction || bg.interaction === interaction) &&
      (!light || HAS_LIGHT_LOOK.has(bg.id)) &&
      (!lightOnly || bg.cost === 'low') &&
      (!favoritesOnly || favorites.has(bg.id)) &&
      (terms.length === 0 || matchesQuery(bg.id, terms))
  );

  /** Kept per look, so typing or filtering never hands a card a new object to redraw for. */
  const configs = useMemo(
    () => new Map(all.map((bg) => [bg.id, lookConfig(bg, { brand, light })])),
    [brand, light]
  );
  const detailLink = (bg: BackgroundModule<ConfigRecord>) => ({ pathname: localPath(`/bg/${bg.id}`), search: lookSearch(bg, { brand, light }) });

  const goRandom = () => {
    const pool = visible.length ? visible : backgrounds;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    navigate(detailLink(pick as unknown as BackgroundModule<ConfigRecord>), { state: { brand, light } });
  };

  return (
    <div className="pb-px">
      <ScreeningHero language={language} total={backgrounds.length} />

      <div id="effects" tabIndex={-1} className="outline-none sticky top-16 z-40 scroll-mt-16 border-b border-[var(--line)] bg-[var(--topbar-bg)] backdrop-blur-xl">
        <div className="flex flex-col gap-1 px-3 py-2 md:px-8 min-[2140px]:flex-row min-[2140px]:items-center min-[2140px]:justify-between min-[2140px]:gap-6">
          <div className="scroll-fade -mx-3 flex gap-0.5 overflow-x-auto pl-3 pr-8 no-scrollbar lg:pr-3">
            <Filter active={!category} onClick={() => setFilter('category', null)}>
              {text.filterAll}
              <sup className="text-[10px]">{backgrounds.length}</sup>
            </Filter>
            {CATEGORY_ORDER.filter((key) => categoryCounts.has(key)).map((key) => (
              <Filter key={key} active={category === key} onClick={() => setFilter('category', category === key ? null : key)}>
                {categoryLabels[language][key]}
                <sup className="text-[10px]">{categoryCounts.get(key)}</sup>
              </Filter>
            ))}
          </div>
          <div className="scroll-fade -mx-3 flex items-center gap-0.5 overflow-x-auto pl-3 pr-8 no-scrollbar lg:pr-3">
            <label className="relative mr-1.5 flex shrink-0 items-center">
              <Search className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    if (query) setQuery('');
                    else event.currentTarget.blur();
                  }
                }}
                placeholder={text.searchPlaceholder}
                aria-label={text.searchLabel}
                enterKeyHint="search"
                className="h-8 w-[10.5rem] rounded-[3px] border border-[var(--input)] bg-transparent pl-7 pr-7 text-[16px] text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--text-main)] sm:w-44 sm:text-[14px] [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    searchRef.current?.focus();
                  }}
                  aria-label={text.clearSearch}
                  className="absolute right-1 rounded-[3px] p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-2 hidden text-[11px] text-[var(--text-muted)] lg:block">/</kbd>
              )}
            </label>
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
            <Filter active={light} onClick={() => setFilter('bg', light ? null : 'light')} title={text.filterLightBackgroundHint}>
              <Sun className="h-3.5 w-3.5" />
              {text.filterLightBackground}
            </Filter>
            <Filter active={lightOnly} onClick={() => setFilter('light', lightOnly ? null : '1')} title={text.filterLightOnlyHint}>
              {text.filterLightOnly}
            </Filter>
            <Filter active={favoritesOnly} onClick={() => setFilter('fav', favoritesOnly ? null : '1')}>
              <Heart className="h-3.5 w-3.5" />
              {text.filterFavorites}
              {favoriteCount > 0 && <sup className="text-[10px]">{favoriteCount}</sup>}
            </Filter>
            <span className="mx-2 h-4 w-px shrink-0 bg-[var(--line)]" />
            <BrandColorInput value={brand} onChange={(color) => setFilter('color', color && color.slice(1))} text={text} />
            <label className="relative flex shrink-0 items-center" title={text.sortLabel}>
              <ArrowDownWideNarrow className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <select
                value={sort ?? ''}
                onChange={(event) => setFilter('sort', event.target.value || null)}
                aria-label={text.sortLabel}
                className="h-8 cursor-pointer appearance-none rounded-[3px] bg-transparent pl-7 pr-2 text-[16px] text-[var(--text-main)] transition-colors [field-sizing:content] hover:bg-[var(--surface-soft)] sm:text-[14px] [&>option]:bg-[var(--bg-main)]"
              >
                <option value="">{text.sortFeatured}</option>
                <option value="new">{text.sortNewest}</option>
                <option value="light">{text.sortLightest}</option>
              </select>
            </label>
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

      <p className="sr-only" role="status">
        {visible.length < backgrounds.length ? text.resultCount.replace('{n}', String(visible.length)) : ''}
      </p>

      {visible.length === 0 ? (
        <div className="px-5 py-28 text-center">
          <p className="text-[var(--text-muted)]">{favoritesOnly && favoriteCount === 0 ? text.noFavorites : text.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              searchRef.current?.focus({ preventScroll: true });
              setParams({ ...(sort && { sort }), ...(brand && { color: brand.slice(1) }) }, { replace: true, preventScrollReset: true });
            }}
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
              <li key={bg.id} className="group relative">
                <Link
                  to={detailLink(bg as unknown as BackgroundModule<ConfigRecord>)}
                  state={{ brand, light }}
                  className="relative block aspect-[16/11] overflow-hidden bg-black text-white outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
                >
                  <CanvasBackground
                    config={configs.get(bg.id)!}
                    effect={bg as unknown as BackgroundModule<ConfigRecord>}
                    autoplay={bg.interaction}
                    renderScale={2}
                    pauseWhenOffscreen
                    still={reducedMotion && 'until-hover'}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-4 pb-3.5">
                    <div className="min-w-0">
                      <h2 className="display-title -mb-1.5 truncate pb-1.5 text-[30px] font-bold leading-none tracking-wide">{localized.name}</h2>
                      <p className="mt-1.5 line-clamp-1 max-h-0 text-[13px] text-white/75 opacity-0 transition-all duration-300 group-hover:max-h-6 group-hover:opacity-100 group-has-[a:focus-visible]:max-h-6 group-has-[a:focus-visible]:opacity-100">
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
                {/* Beside the link, not inside it. Shown on hover or focus, always when marked or on touch screens. */}
                <FavoriteButton
                  id={bg.id}
                  name={localized.name}
                  className="absolute right-1 top-1 p-3 text-white opacity-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] transition-opacity focus-visible:opacity-100 focus-visible:-outline-offset-4 focus-visible:outline-white group-hover:opacity-100 aria-pressed:opacity-100 [@media(hover:none)]:opacity-100"
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
