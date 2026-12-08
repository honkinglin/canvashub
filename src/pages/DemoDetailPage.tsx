import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Code, LayoutTemplate, Link2, PanelRightClose, RotateCcw, Settings2, SlidersHorizontal, Shuffle } from 'lucide-react';
import { getBackgroundById } from '../backgrounds';
import CanvasBackground from '../components/CanvasBackground';
import ConfigPanel from '../components/ConfigPanel';
import { costLabels, getBackgroundLocalized, interactionLabels, localeText } from '../i18n';
import { useUI, type Language } from '../ui/UIContext';
import { configFromParams, configToParams, isDarkColor, randomizeConfig } from '../lib/effectConfig';
import type { BackgroundModule, CanvasRenderFunction, ConfigRecord, ConfigValue } from '../types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type CodeFormat = 'html' | 'javascript';
type Text = (typeof localeText)[Language];

// The code view (syntax highlighter and each effect's snippet generator) loads only when opened.
const CodeRenderer = lazy(() => import('../components/CodeRenderer'));

const CodeSkeleton = () => <div className="min-h-48 flex-1 animate-pulse rounded-xl bg-[var(--surface-border)]" />;

const extractScript = (code: string) => code.match(/<script>([\s\S]*?)<\/script>/i)?.[1]?.trim() ?? code;

const SITE_TITLE = 'CanvasHub - Beautiful Canvas Backgrounds';

const glass =
  'border border-white/10 bg-[rgba(10,12,20,0.62)] text-white shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl';

/** A sample landing page laid over the effect, to judge readability before using it. */
function MockPage({ text, dark, dim, inset }: { text: Text; dark: boolean; dim: number; inset: boolean }) {
  const fg = dark ? 'text-white' : 'text-[#111318]';
  const muted = dark ? 'text-white/70' : 'text-[#111318]/65';
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0" style={{ background: dark ? '#000' : '#fff', opacity: dim / 100 }} />
      <div className={`relative flex h-full flex-col px-6 md:px-12 ${inset ? 'lg:pr-[424px]' : ''} ${fg}`}>
        <div className="mt-16 flex h-14 items-center justify-between md:mt-20">
          <span className="font-semibold tracking-tight">Acme</span>
          <div className={`hidden gap-6 text-sm sm:flex ${muted}`}>
            {text.mockNav.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center pb-24 text-center">
          <h2 className="display-title max-w-3xl text-3xl leading-tight md:text-6xl">{text.mockTitle}</h2>
          <p className={`mt-5 max-w-xl text-base md:text-lg ${muted}`}>{text.mockSubtitle}</p>
          <div className="mt-8 flex gap-3">
            <span className="rounded-full bg-[var(--accent-strong)] px-5 py-2.5 text-sm font-medium text-white">{text.mockPrimary}</span>
            <span className={`rounded-full border px-5 py-2.5 text-sm font-medium ${dark ? 'border-white/30' : 'border-black/20'}`}>
              {text.mockSecondary}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoDetailContent({ bgModule, language }: { bgModule: BackgroundModule<ConfigRecord>; language: Language }) {
  const text = localeText[language];
  const [params, setParams] = useSearchParams();
  const defaults = bgModule.defaultConfig;
  const [config, setConfig] = useState<ConfigRecord>(() => configFromParams(bgModule.configSchema, defaults, params));
  const [activeTab, setActiveTab] = useState<'config' | 'code'>('config');
  const [codeFormat, setCodeFormat] = useState<CodeFormat>('html');
  const [panelOpen, setPanelOpen] = useState(true);
  const [pagePreview, setPagePreview] = useState(false);
  const [dim, setDim] = useState(20);
  const [linkCopied, setLinkCopied] = useState(false);
  const [codegen, setCodegen] = useState<{ id: string; generate: (config: ConfigRecord) => string } | null>(null);
  const [wantCode, setWantCode] = useState(false);

  // Keep the URL in step with the controls so any state can be shared or bookmarked.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setParams(configToParams(bgModule.configSchema, defaults, config), { replace: true });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [config, bgModule.configSchema, defaults, setParams]);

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
      .catch((error) => console.error('Failed to load code generator', error));
    return () => {
      cancelled = true;
    };
  }, [codeRequested, bgModule]);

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
      document.title = SITE_TITLE;
    };
  }, [localized.name]);
  const generatedCode = codegen?.id === bgModule.id ? codegen.generate(config) : null;
  const code = generatedCode && (codeFormat === 'html' ? generatedCode : extractScript(generatedCode));
  const background = typeof config.backgroundColor === 'string' ? config.backgroundColor : '#000000';
  const darkBackground = isDarkColor(background);

  return (
    <div className="relative h-[calc(100dvh-64px)] overflow-hidden" style={{ background }}>
      <CanvasBackground config={config} renderFn={bgModule.render as CanvasRenderFunction<ConfigRecord>} />

      {pagePreview && <MockPage text={text} dark={darkBackground} dim={dim} inset={panelOpen} />}

      {/* Title */}
      <div className={`absolute left-3 top-3 z-20 flex max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl py-1.5 pl-1.5 pr-4 md:left-4 md:top-4 ${glass}`}>
        <Link
          to="/"
          aria-label={text.backToGallery}
          title={text.backToGallery}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold">{localized.name}</h1>
          <p className="truncate font-mono text-[10px] text-white/60">
            {interactionLabels[language][bgModule.interaction]} · {costLabels[language][bgModule.cost]}
          </p>
        </div>
      </div>

      {/* View toolbar */}
      <div
        className={`absolute bottom-3 left-3 z-20 flex items-center gap-1 rounded-2xl p-1.5 md:bottom-4 md:left-4 ${glass} ${
          panelOpen ? 'max-lg:hidden' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => setPagePreview((value) => !value)}
          aria-pressed={pagePreview}
          title={text.pagePreviewHint}
          className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] transition ${
            pagePreview ? 'bg-white text-[#0a0c14]' : 'text-white/85 hover:bg-white/10'
          }`}
        >
          <LayoutTemplate className="h-4 w-4" />
          {text.pagePreview}
        </button>
        {pagePreview && (
          <div className="flex items-center gap-3 px-3">
            <span className="text-[12px] text-white/70">{text.dimLabel}</span>
            <Slider className="w-28" min={0} max={80} step={1} value={[dim]} onValueChange={(next) => setDim(next[0] ?? dim)} />
            <span className="w-8 font-mono text-[11px] tabular-nums text-white/70">{dim}%</span>
          </div>
        )}
      </div>

      {/* Controls drawer */}
      {panelOpen ? (
        <aside
          className="absolute inset-x-2 bottom-2 z-30 flex max-h-[62%] flex-col overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl lg:inset-x-auto lg:bottom-4 lg:right-4 lg:top-4 lg:max-h-none lg:w-[392px]"
        >
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'config' | 'code')} className="flex min-h-0 flex-1 flex-col gap-0">
            <div className="flex items-center gap-2 border-b border-[var(--surface-border)] p-2">
              <TabsList className="grid flex-1 grid-cols-2">
                <TabsTrigger value="config" className="gap-1.5">
                  <Settings2 className="h-4 w-4" />
                  {text.tabConfig}
                </TabsTrigger>
                <TabsTrigger value="code" className="gap-1.5" onPointerEnter={() => setWantCode(true)} onFocus={() => setWantCode(true)}>
                  <Code className="h-4 w-4" />
                  {text.tabCode}
                </TabsTrigger>
              </TabsList>
              <Button size="icon" variant="ghost" onClick={() => setPanelOpen(false)} aria-label={text.hideControls} title={text.hideControls}>
                <PanelRightClose className="h-4 w-4" />
              </Button>
            </div>

            <TabsContent value="config" className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center gap-1 border-b border-[var(--surface-border)] px-3 py-2">
                <Button size="sm" variant="ghost" onClick={() => setConfig({ ...defaults })} className="gap-1.5">
                  <RotateCcw className="h-3.5 w-3.5" />
                  {text.resetConfig}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfig(randomizeConfig(bgModule.configSchema, defaults))} className="gap-1.5">
                  <Shuffle className="h-3.5 w-3.5" />
                  {text.randomizeConfig}
                </Button>
                <Button size="sm" variant="ghost" onClick={copyLink} className="ml-auto gap-1.5">
                  {linkCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5" />}
                  {linkCopied ? text.linkCopied : text.shareLink}
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <ConfigPanel schema={bgModule.configSchema} config={config} onChange={handleConfigChange} language={language} />
              </div>
            </TabsContent>

            <TabsContent value="code" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
              <div className="flex rounded-full border border-[var(--surface-border)] p-1 self-start">
                {(['html', 'javascript'] as const).map((format) => (
                  <button
                    key={format}
                    type="button"
                    onClick={() => setCodeFormat(format)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      codeFormat === format ? 'bg-[var(--text-main)] text-[var(--bg-main)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {format === 'html' ? text.codeFullHtml : text.codeJsOnly}
                  </button>
                ))}
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">{text.codeHint}</p>
              {code ? (
                <Suspense fallback={<CodeSkeleton />}>
                  <CodeRenderer code={code} language={codeFormat} copyLabel={text.detailCopy} copiedLabel={text.detailCopied} />
                </Suspense>
              ) : (
                <CodeSkeleton />
              )}
            </TabsContent>
          </Tabs>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className={`absolute bottom-3 right-3 z-30 inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-[13px] md:bottom-auto md:right-4 md:top-4 ${glass}`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          {text.showControls}
        </button>
      )}
    </div>
  );
}

export default function DemoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const bgModule = getBackgroundById(id || '');
  const { language } = useUI();
  const text = localeText[language];

  if (!bgModule) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <h2 className="text-2xl font-bold mb-4 text-[var(--text-main)]">{text.notFoundTitle}</h2>
        <Button onClick={() => navigate('/')} variant="secondary">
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
