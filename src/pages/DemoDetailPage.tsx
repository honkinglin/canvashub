import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Blend, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, LayoutTemplate, Link2, MousePointer2, MousePointerClick, PanelBottomClose, PanelRightClose, RotateCcw, SlidersHorizontal, Shuffle, Sparkles } from 'lucide-react';
import { backgrounds, getBackgroundById } from '../backgrounds';
import CanvasBackground from '../components/CanvasBackground';
import ConfigPanel from '../components/ConfigPanel';
import PresetPicker from '../components/PresetPicker';
import ExportPanel from '../components/ExportPanel';
import SimilarEffects from '../components/SimilarEffects';
import { LoadBoundary, LoadFailed } from '../components/LoadFailed';
import FavoriteButton from '../components/FavoriteButton';
import { costLabels, getBackgroundLocalized, interactionLabels, localeText } from '../i18n';
import { useUI, type Language } from '../ui/UIContext';
import { agentCatalogUrl, generateAgentPrompt } from '../lib/agentPrompt';
import { generatePackageCode, type PackageFormat } from '../lib/npmSnippet';
import { useMotionPaused, useReducedMotion } from '../lib/useReducedMotion';
import { loadRender, preloadRenders } from '../lib/effectLoader';
import { brandConfig, brandSearch, parseBrand } from '../lib/brandColor';
import { configFromParams, configToParams, isDarkColor, randomizeConfig } from '../lib/effectConfig';
import type { BackgroundModule, ConfigRecord, ConfigValue, EffectInteraction } from '../types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

type CodeFormat = 'agent' | 'html' | 'javascript' | PackageFormat;
type Text = (typeof localeText)[Language];

// The code view (syntax highlighter and each effect's snippet generator) loads only when opened.
const CodeRenderer = lazy(() => import('../components/CodeRenderer'));

const CodeSkeleton = () => <div className="min-h-48 flex-1 animate-pulse rounded-[3px] bg-[var(--surface-soft)]" />;

const extractScript = (code: string) => code.match(/<script>([\s\S]*?)<\/script>/i)?.[1]?.trim() ?? code;

const INTERACTION_ICON = {
  none: Sparkles,
  hover: MousePointer2,
  click: MousePointerClick,
} satisfies Record<EffectInteraction, unknown>;

function PanelAction({
  onClick,
  icon,
  children,
  className = '',
}: {
  onClick: () => void;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] px-2.5 py-1.5 text-[14px] text-[var(--text-main)] max-[359px]:gap-1 max-[359px]:px-1.5 transition-colors hover:bg-[var(--surface-soft)] ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

/** A sample landing page laid over the effect, to judge readability before using it. */
function MockPage({ text, dark, dim }: { text: Text; dark: boolean; dim: number }) {
  const fg = dark ? 'text-white' : 'text-[#111318]';
  const muted = dark ? 'text-white/70' : 'text-[#111318]/65';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0" style={{ background: dark ? '#000' : '#fff', opacity: dim / 100 }} />
      <div className={`relative flex h-full flex-col px-6 md:px-12 ${fg}`}>
        <div className="mt-16 flex h-14 items-center justify-between md:mt-20">
          <span className="font-semibold tracking-tight">Acme</span>
          <div className={`hidden gap-6 text-sm sm:flex ${muted}`}>
            {text.mockNav.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center pb-24 text-center">
          <h2 className="max-w-3xl text-3xl font-semibold leading-tight tracking-tight md:text-6xl">{text.mockTitle}</h2>
          <p className={`mt-5 max-w-xl text-base md:text-lg ${muted}`}>{text.mockSubtitle}</p>
          <div className="mt-8 flex gap-3">
            <span className={`rounded-full px-5 py-2.5 text-sm font-medium ${dark ? 'bg-white text-black' : 'bg-black text-white'}`}>{text.mockPrimary}</span>
            <span className={`rounded-full border px-5 py-2.5 text-sm font-medium ${dark ? 'border-white/30' : 'border-black/20'}`}>
              {text.mockSecondary}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** View state carried from one effect to the next when browsing with the pager. */
interface ViewState {
  panelOpen: boolean;
  sheetTall: boolean;
  pagePreview: boolean;
  dim: number;
  brand: string | null;
}

const isViewState = (value: unknown): value is ViewState =>
  typeof value === 'object' && value !== null && 'panelOpen' in value && 'pagePreview' in value;

/** Keys typed into these are the control's own, so the pager leaves them alone. */
const OWNS_ARROW_KEYS = 'input, textarea, select, [contenteditable="true"], [role="slider"], [role="tab"], [role="radio"], [role="listbox"], [role="menu"], [role="region"]';

const TABS = ['config', 'code', 'export'] as const;

/** The pager link that was just used. Each effect mounts its own page, which hands focus back to the same link. */
let usedPager: 'prev' | 'next' | null = null;

function DemoDetailContent({ bgModule, language }: { bgModule: BackgroundModule<ConfigRecord>; language: Language }) {
  const text = localeText[language];
  const { localPath } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const carried = isViewState(location.state) ? location.state : null;
  const [params, setParams] = useSearchParams();
  // The color picked in the gallery. It stays for the next effects however this one is tuned.
  const [brand] = useState(() => parseBrand((location.state as { brand?: unknown } | null)?.brand));
  const branded = useMemo(() => (brand ? brandConfig(bgModule, brand) : null), [bgModule, brand]);
  const defaults = bgModule.defaultConfig;
  const [config, setConfig] = useState<ConfigRecord>(() => configFromParams(bgModule.configSchema, defaults, params));
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('config');
  const [codeFormat, setCodeFormat] = useState<CodeFormat>('agent');
  const [panelOpen, setPanelOpen] = useState(carried?.panelOpen ?? true);
  // On phones the panel is a bottom sheet: half height leaves the effect in view, tall gives the controls room.
  const [sheetTall, setSheetTall] = useState(carried?.sheetTall ?? false);
  const [pagePreview, setPagePreview] = useState(carried?.pagePreview ?? false);
  const [dim, setDim] = useState(carried?.dim ?? 20);
  const [loadFailed, setLoadFailed] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [codegen, setCodegen] = useState<{ id: string; generate: (config: ConfigRecord) => string } | null>(null);
  const [codeFailed, setCodeFailed] = useState(false);
  const [wantCode, setWantCode] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const motionPaused = useMotionPaused();
  const reducedMotion = useReducedMotion();
  const prevRef = useRef<HTMLAnchorElement>(null);
  const nextRef = useRef<HTMLAnchorElement>(null);
  const showPanelRef = useRef<HTMLButtonElement>(null);
  const hidePanelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (usedPager) (usedPager === 'prev' ? prevRef : nextRef).current?.focus({ preventScroll: true });
    usedPager = null;
  }, []);

  // The button that was pressed goes away, so focus moves to the one that undoes it.
  const togglePanel = (open: boolean) => {
    setPanelOpen(open);
    requestAnimationFrame(() => (open ? hidePanelRef : showPanelRef).current?.focus({ preventScroll: true }));
  };

  // The similar effects sit below the controls, out of view on most screens.
  const showSimilar = () => {
    const section = document.getElementById('similar-effects')?.parentElement;
    section?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    section?.querySelector('a')?.focus({ preventScroll: true });
  };

  // Arrow keys, Home and End move between the tabs, as screen readers announce for a tab list.
  const onTabKey = (event: ReactKeyboardEvent) => {
    const at = TABS.indexOf(activeTab);
    const to = { ArrowRight: (at + 1) % TABS.length, ArrowLeft: (at + TABS.length - 1) % TABS.length, Home: 0, End: TABS.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setActiveTab(TABS[to]);
    document.getElementById(`tab-${TABS[to]}`)?.focus();
  };

  // Keep the URL in step with the controls so any state can be shared or bookmarked.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setParams(configToParams(bgModule.configSchema, defaults, config), { replace: true, state: { brand } });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [config, bgModule.configSchema, defaults, brand, setParams]);

  // Fetch the snippet generator the first time the code tab is opened or hovered.
  const codeRequested = wantCode || activeTab === 'code';
  useEffect(() => {
    if (!codeRequested) return;
    let cancelled = false;
    bgModule
      .loadCodegen()
      .then((generate) => {
        if (!cancelled) setCodegen({ id: bgModule.id, generate });
      })
      .catch((error) => {
        console.error('Failed to load code generator', error);
        if (!cancelled) setCodeFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [codeRequested, bgModule]);

  // Neighbours in gallery order, wrapping at both ends.
  const index = backgrounds.findIndex((bg) => bg.id === bgModule.id);
  const prev = backgrounds[(index - 1 + backgrounds.length) % backgrounds.length];
  const next = backgrounds[(index + 1) % backgrounds.length];
  const prevName = getBackgroundLocalized(language, prev.id, prev.name, prev.description).name;
  const nextName = getBackgroundLocalized(language, next.id, next.name, next.description).name;
  // Both neighbours are ready by the time someone steps to them.
  useEffect(() => {
    loadRender(bgModule).then(
      () => preloadRenders([prev, next] as unknown as BackgroundModule<ConfigRecord>[]),
      () => {}
    );
  }, [bgModule, prev, next]);
  const viewState: ViewState = { panelOpen, sheetTall, pagePreview, dim, brand };
  const effectLink = (bg: (typeof backgrounds)[number]) => ({
    pathname: localPath(`/bg/${bg.id}`),
    search: brandSearch(bg as unknown as BackgroundModule<ConfigRecord>, brand),
  });

  // Step from the id in the address bar, not this render's: navigation runs as a
  // transition, so quick repeated presses can land before the next page mounts.
  // Replace rather than push, so the browser's back button still returns to the gallery.
  const step = useRef<(delta: number) => void>(() => {});
  useEffect(() => {
    step.current = (delta: number) => {
      const currentId = decodeURIComponent(window.location.pathname.split('/bg/').pop() ?? '');
      const from = backgrounds.findIndex((bg) => bg.id === currentId);
      const target = backgrounds[((from === -1 ? index : from) + delta + backgrounds.length) % backgrounds.length];
      navigate(effectLink(target), { replace: true, state: viewState });
    };
  });

  // ← and → step through the effects unless a control has focus and needs the keys.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
      const target = event.target as Element | null;
      if (target?.closest?.(OWNS_ARROW_KEYS)) return;
      event.preventDefault();
      step.current(event.key === 'ArrowLeft' ? -1 : 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // On touch screens a quick sideways flick on the effect switches to the neighbour.
  // Slow drags are left to the effect itself, which follows the finger.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let start: { x: number; y: number; t: number } | null = null;
    const onStart = (event: TouchEvent) => {
      const target = event.target as Element | null;
      if (event.touches.length !== 1 || target?.closest('aside, button, a, input, [role="slider"]')) {
        start = null;
        return;
      }
      const touch = event.touches[0];
      start = { x: touch.clientX, y: touch.clientY, t: performance.now() };
    };
    const onEnd = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const quick = performance.now() - start.t < 350;
      start = null;
      if (quick && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) {
        step.current(dx > 0 ? -1 : 1);
      }
    };
    const onCancel = () => {
      start = null;
    };
    stage.addEventListener('touchstart', onStart, { passive: true });
    stage.addEventListener('touchend', onEnd, { passive: true });
    stage.addEventListener('touchcancel', onCancel);
    return () => {
      stage.removeEventListener('touchstart', onStart);
      stage.removeEventListener('touchend', onEnd);
      stage.removeEventListener('touchcancel', onCancel);
    };
  }, []);

  const handleConfigChange = (key: string, value: ConfigValue) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const copyLink = async () => {
    const query = configToParams(bgModule.configSchema, defaults, config).toString();
    const url = `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ''}`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch (error) {
      console.error('Failed to copy link', error);
    }
  };

  const localized = getBackgroundLocalized(language, bgModule.id, bgModule.name, bgModule.description);

  // Match the per-effect title its static page is served with (plugins/route-pages.ts).
  useEffect(() => {
    document.title = `${localized.name} - CanvasHub`;
    return () => {
      document.title = text.siteTitle;
    };
  }, [localized.name, text.siteTitle]);
  const generatedCode = codegen?.id === bgModule.id ? codegen.generate(config) : null;
  const code =
    codeFormat === 'agent'
      ? generateAgentPrompt(bgModule, localized.name, config, language)
      : codeFormat === 'npm' || codeFormat === 'react'
      ? generatePackageCode(bgModule, config, codeFormat)
      : generatedCode && (codeFormat === 'html' ? generatedCode : extractScript(generatedCode));
  const codeLanguage = codeFormat === 'agent' ? 'text' : codeFormat === 'react' ? 'tsx' : codeFormat === 'npm' ? 'javascript' : codeFormat;
  const codeFileName = codeFormat === 'npm' ? 'main.js' : undefined;
  const codeHint = codeFormat === 'agent' ? text.codeHintAgent : codeFormat === 'npm' ? text.codeHintNpm : codeFormat === 'react' ? text.codeHintReact : text.codeHint;
  const background = typeof config.backgroundColor === 'string' ? config.backgroundColor : '#000000';
  const darkBackground = isDarkColor(background);

  const InteractionIcon = INTERACTION_ICON[bgModule.interaction];
  const shade = darkBackground ? '0 0 0' : '255 255 255';
  const onCanvas = darkBackground ? 'text-white [text-shadow:0_1px_14px_rgba(0,0,0,0.45)]' : 'text-black [text-shadow:0_1px_14px_rgba(255,255,255,0.5)]';

  return (
    <div ref={stageRef} className="relative h-[calc(100dvh-65px)] overflow-hidden" style={{ background }}>
      {/* The part the panel leaves free. The effect fills it, so its center is never covered; the tall phone sheet is brief and may overlap. */}
      <div className={`absolute inset-0 overflow-hidden ${panelOpen ? 'max-lg:bottom-[46%] lg:right-[420px]' : ''}`}>
        <CanvasBackground config={config} effect={bgModule} still={motionPaused} label={`${localized.name}: ${localized.description}`} onLoadError={() => setLoadFailed(true)} />
        {loadFailed && (
          <div className={`absolute inset-0 grid place-items-center ${onCanvas}`}>
            <LoadFailed />
          </div>
        )}

        {pagePreview && <MockPage text={text} dark={darkBackground} dim={dim} />}

        {pagePreview && <h1 className="sr-only">{localized.name}</h1>}

        {/* Title, set straight on the effect like the home page wordmark */}
        {!pagePreview && (
          <div className={`pointer-events-none absolute left-5 top-5 z-20 max-w-[calc(100%-2.5rem)] md:left-8 md:top-7 md:max-w-[calc(100%-4rem)] ${onCanvas}`} style={{ '--ring': 'currentColor' } as CSSProperties}>
            {/* A soft shade in the corner, so the small type stays readable on bright effects. */}
            <div
              className="absolute -bottom-[45%] -left-8 -right-[30%] -top-8 -z-10"
              style={{ background: `radial-gradient(farthest-side at 0 0, rgb(${shade} / 0.6), rgb(${shade} / 0.54) 60%, rgb(${shade} / 0))` }}
            />
            <div className="flex items-center gap-2 sm:gap-5">
              <Link
                to={{ pathname: localPath('/'), search: brand ? `?color=${brand.slice(1)}` : '' }}
                className="pointer-events-auto inline-flex whitespace-nowrap items-center gap-1.5 text-[14px]"
              >
                <ArrowLeft className="h-4 w-4" />
                {text.backToGallery}
              </Link>
              <nav aria-label={text.effectPager} className="pointer-events-auto -my-2 inline-flex items-center text-[14px]">
                <Link
                  ref={prevRef}
                  onClick={() => (usedPager = 'prev')}
                  to={effectLink(prev)}
                  replace
                  state={viewState}
                  aria-label={`${text.prevEffect}: ${prevName}`}
                  title={`${text.prevEffect}: ${prevName} (←)`}
                  className="rounded-[3px] p-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Link>
                <span className="min-w-[3.25rem] text-center tabular-nums" aria-hidden="true">
                  {index + 1} / {backgrounds.length}
                </span>
                <Link
                  ref={nextRef}
                  onClick={() => (usedPager = 'next')}
                  to={effectLink(next)}
                  replace
                  state={viewState}
                  aria-label={`${text.nextEffect}: ${nextName}`}
                  title={`${text.nextEffect}: ${nextName} (→)`}
                  className="rounded-[3px] p-2"
                >
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </nav>
              <FavoriteButton
                id={bgModule.id}
                name={localized.name}
                className="pointer-events-auto -my-2 -ml-2 rounded-[3px] p-2"
              />
            </div>
            <h1 className="display-title mt-3 text-[clamp(3rem,7vw,6.5rem)] font-extrabold uppercase">{localized.name}</h1>
            <p className="mt-3 flex items-center gap-4 text-[14px]">
              <span className="inline-flex items-center gap-1.5">
                <InteractionIcon className="h-4 w-4" />
                {interactionLabels[language][bgModule.interaction]}
              </span>
              <span>{costLabels[language][bgModule.cost]}</span>
            </p>
          </div>
        )}

        {/* View toolbar */}
        <div
          className={`absolute bottom-4 left-4 z-20 flex items-center gap-1 rounded-[4px] border border-[var(--surface-border)] bg-[var(--surface)] p-1 text-[var(--text-main)] backdrop-blur-xl md:bottom-6 md:left-8 ${
            panelOpen ? 'max-lg:hidden' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => setPagePreview((value) => !value)}
            aria-pressed={pagePreview}
            title={text.pagePreviewHint}
            className={`inline-flex items-center gap-2 rounded-[3px] px-3 py-2 text-[14px] transition-colors ${
              pagePreview ? 'bg-[var(--text-main)] text-[var(--bg-main)]' : 'hover:bg-[var(--surface-soft)]'
            }`}
          >
            <LayoutTemplate className="h-4 w-4" />
            {text.pagePreview}
          </button>
          {pagePreview && (
            <div className="flex items-center gap-3 px-2 sm:px-3">
              <span className="text-[13px] text-[var(--text-muted)] max-sm:hidden">{text.dimLabel}</span>
              <Slider aria-label={text.dimLabel} className="w-20 sm:w-28" min={0} max={80} step={1} value={[dim]} onValueChange={(next) => setDim(next[0] ?? dim)} />
              <span className="w-9 text-right text-[13px] tabular-nums text-[var(--text-muted)]">{dim}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Controls drawer */}
      {panelOpen ? (
        <aside className={`absolute inset-x-0 bottom-0 z-30 flex flex-col overflow-hidden ${sheetTall ? 'h-[85%]' : 'h-[46%]'} border-t border-[var(--line)] bg-[var(--bg-main)] text-[var(--text-main)] lg:left-auto lg:top-0 lg:h-auto lg:w-[420px] lg:border-l lg:border-t-0`}>
          <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pl-5 pr-2">
            <div role="tablist" aria-label={localized.name} onKeyDown={onTabKey} className="flex gap-6">
              {(
                [
                  ['config', text.tabConfig],
                  ['code', text.tabCode],
                  ['export', text.tabExport],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  id={`tab-${tab}`}
                  aria-selected={activeTab === tab}
                  aria-controls={activeTab === tab ? `panel-${tab}` : undefined}
                  tabIndex={activeTab === tab ? 0 : -1}
                  onClick={() => setActiveTab(tab)}
                  onPointerEnter={tab === 'code' ? () => setWantCode(true) : undefined}
                  onFocus={tab === 'code' ? () => setWantCode(true) : undefined}
                  className={`display-title -mb-px border-b-2 pb-2.5 pt-3.5 text-[24px] font-bold tracking-wide transition-colors ${
                    activeTab === tab
                      ? 'border-[var(--text-main)] text-[var(--text-main)]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setSheetTall((value) => !value)}
                aria-label={sheetTall ? text.collapseControls : text.expandControls}
                title={sheetTall ? text.collapseControls : text.expandControls}
                className="grid h-10 w-10 place-items-center rounded-[3px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)] lg:hidden"
              >
                {sheetTall ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              </button>
              <button
                type="button"
                ref={hidePanelRef}
                onClick={() => togglePanel(false)}
                aria-label={text.hideControls}
                title={text.hideControls}
                className="grid h-10 w-10 place-items-center rounded-[3px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)] lg:h-9 lg:w-9"
              >
                <PanelBottomClose className="h-4 w-4 lg:hidden" />
                <PanelRightClose className="hidden h-4 w-4 lg:block" />
              </button>
            </div>
          </div>

          {activeTab === 'config' ? (
            <div role="tabpanel" id="panel-config" aria-labelledby="tab-config" className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center border-b border-[var(--line)] px-3 py-1.5 max-[359px]:px-1 sm:gap-1">
                <PanelAction onClick={() => setConfig({ ...defaults })} icon={<RotateCcw className="h-3.5 w-3.5" />}>
                  {text.resetConfig}
                </PanelAction>
                <PanelAction onClick={() => setConfig(randomizeConfig(bgModule.configSchema, defaults))} icon={<Shuffle className="h-3.5 w-3.5" />}>
                  {text.randomizeConfig}
                </PanelAction>
                <PanelAction onClick={showSimilar} icon={<Blend className="h-3.5 w-3.5" />}>
                  {text.showSimilar}
                </PanelAction>
                <PanelAction
                  onClick={copyLink}
                  icon={linkCopied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                  className="ml-auto"
                >
                  <span aria-live="polite">{linkCopied ? text.linkCopied : text.shareLink}</span>
                </PanelAction>
              </div>
              <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-5 py-5">
                <PresetPicker
                  effectId={bgModule.id}
                  schema={bgModule.configSchema}
                  defaults={defaults}
                  presets={bgModule.presets ?? []}
                  branded={branded}
                  config={config}
                  onApply={setConfig}
                  language={language}
                />
                <ConfigPanel schema={bgModule.configSchema} config={config} onChange={handleConfigChange} language={language} />
                <SimilarEffects effectId={bgModule.id} state={{ ...viewState, sheetTall: false }} brand={brand} />
              </div>
            </div>
          ) : activeTab === 'export' ? (
            <div role="tabpanel" id="panel-export" aria-labelledby="tab-export" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-5">
              <ExportPanel
                bgModule={bgModule}
                config={config}
                background={background}
                getLiveCanvas={() => stageRef.current?.querySelector('canvas') ?? null}
                language={language}
              />
            </div>
          ) : (
            <div role="tabpanel" id="panel-code" aria-labelledby="tab-code" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-4">
              <div className="flex flex-wrap gap-1 self-start" role="group" aria-label={text.tabCode}>
                {(['agent', 'html', 'javascript', 'npm', 'react'] as const).map((format) => (
                  <button
                    key={format}
                    type="button"
                    onClick={() => setCodeFormat(format)}
                    aria-pressed={codeFormat === format}
                    className={`rounded-[3px] px-2.5 py-1.5 text-[14px] transition-colors ${
                      codeFormat === format
                        ? 'bg-[var(--text-main)] text-[var(--bg-main)]'
                        : 'text-[var(--text-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {{ agent: text.codeAgent, html: text.codeFullHtml, javascript: text.codeJsOnly, npm: text.codeNpm, react: text.codeReact }[format]}
                  </button>
                ))}
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--text-muted)]">
                {codeHint}
                {codeFormat === 'agent' && (
                  <>
                    {' '}
                    {text.codeHintAgentChoose}
                    {language === 'zh' ? '：' : ': '}
                    <a href={agentCatalogUrl()} target="_blank" rel="noreferrer" className="text-[var(--text-main)] underline underline-offset-4">
                      llms.txt
                    </a>
                  </>
                )}
              </p>
              {code ? (
                <LoadBoundary className="min-h-48 flex-1">
                  <Suspense fallback={<CodeSkeleton />}>
                    <CodeRenderer code={code} language={codeLanguage} fileName={codeFileName} copyLabel={text.detailCopy} copiedLabel={text.detailCopied} wrap={codeFormat === 'agent'} />
                  </Suspense>
                </LoadBoundary>
              ) : codeFailed ? (
                <LoadFailed className="min-h-48 flex-1" />
              ) : (
                <CodeSkeleton />
              )}
            </div>
          )}
        </aside>
      ) : (
        <button
          type="button"
          ref={showPanelRef}
          onClick={() => togglePanel(true)}
          className="absolute bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-[4px] border border-[var(--surface-border)] bg-[var(--surface)] px-4 py-2.5 text-[14px] text-[var(--text-main)] backdrop-blur-xl transition-colors hover:bg-[var(--bg-main)] md:bottom-auto md:right-4 md:top-4"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {/* On a phone the dim slider needs the room while the sample page is shown. */}
          <span className={pagePreview ? 'max-sm:sr-only' : ''}>{text.showControls}</span>
        </button>
      )}
    </div>
  );
}

export default function DemoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const bgModule = getBackgroundById(id || '');
  const { language, localPath } = useUI();
  const text = localeText[language];

  if (!bgModule) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <h1 className="text-2xl font-bold mb-4 text-[var(--text-main)]">{text.notFoundTitle}</h1>
        <Button onClick={() => navigate(localPath('/'))} variant="secondary">
          {text.notFoundButton}
        </Button>
      </div>
    );
  }

  return (
    <DemoDetailContent
      key={bgModule.id}
      bgModule={bgModule as unknown as BackgroundModule<ConfigRecord>}
      language={language}
    />
  );
}
