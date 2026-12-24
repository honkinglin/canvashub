import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Download, Loader2, Square, Video } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { localeText } from '../i18n';
import type { Language } from '../ui/UIContext';
import type { BackgroundModule, ConfigRecord } from '../types';
import { loadRender } from '../lib/effectLoader';
import { downloadBlob, exportImage, exportVideo, pickVideoType, type ExportSize, type ExportSource } from '../lib/exportEffect';

type Format = 'image' | 'video';
type SizeId = 'view' | 'landscape' | 'uhd' | 'square' | 'portrait';

/** Fixed sizes render the scene at 1x, so particles and lines keep their on-screen density. */
const SIZES: Record<Exclude<SizeId, 'view'>, ExportSize & { videoOk: boolean }> = {
  landscape: { width: 1920, height: 1080, pixelRatio: 1, videoOk: true },
  uhd: { width: 1920, height: 1080, pixelRatio: 2, videoOk: false },
  square: { width: 1080, height: 1080, pixelRatio: 1, videoOk: true },
  portrait: { width: 1080, height: 1920, pixelRatio: 1, videoOk: true },
};

const LENGTHS = [5, 10, 15] as const;

type Status = { kind: 'idle' } | { kind: 'working'; elapsed: number | null } | { kind: 'error'; message: string };

function Choice({ active, onClick, children, disabled }: { active: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-[3px] px-3 py-1.5 text-[14px] transition-colors disabled:pointer-events-none disabled:opacity-40 ${
        active ? 'bg-[var(--text-main)] text-[var(--bg-main)]' : 'text-[var(--text-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]'
      }`}
    >
      {children}
    </button>
  );
}

/** A small rectangle in the size's aspect ratio. */
function AspectMark({ width, height }: { width: number; height: number }) {
  const scale = 18 / Math.max(width, height);
  return (
    <span className="grid h-5 w-5 shrink-0 place-items-center">
      <span className="block rounded-[1.5px] border-[1.5px] border-current" style={{ width: width * scale, height: height * scale }} />
    </span>
  );
}

export default function ExportPanel({
  bgModule,
  config,
  background,
  getLiveCanvas,
  language,
}: {
  bgModule: BackgroundModule<ConfigRecord>;
  config: ConfigRecord;
  background: string;
  getLiveCanvas: () => HTMLCanvasElement | null;
  language: Language;
}) {
  const text = localeText[language];
  const [format, setFormat] = useState<Format>('image');
  const [sizeId, setSizeId] = useState<SizeId>('landscape');
  const [seconds, setSeconds] = useState<(typeof LENGTHS)[number]>(5);
  const [simulatePointer, setSimulatePointer] = useState(true);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const abortRef = useRef<AbortController | null>(null);
  const [videoType] = useState(pickVideoType);

  // Leaving the tab or the page stops a render in progress.
  useEffect(() => () => abortRef.current?.abort(), []);

  const busy = status.kind === 'working';
  const fixed = sizeId === 'view' ? null : SIZES[sizeId];
  const sizeUsable = format === 'image' || !fixed || fixed.videoOk;
  const effectiveSize: SizeId = sizeUsable ? sizeId : 'landscape';

  const liveSize = () => {
    const canvas = getLiveCanvas();
    return canvas ? { width: canvas.width, height: canvas.height } : null;
  };

  const sizeLabel = (id: SizeId) => {
    if (id === 'view') {
      const live = liveSize();
      return live ? `${live.width} × ${live.height}` : '';
    }
    const size = SIZES[id];
    return `${size.width * size.pixelRatio} × ${size.height * size.pixelRatio}`;
  };

  const start = async () => {
    const live = getLiveCanvas();
    if (effectiveSize === 'view' && !live) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setStatus({ kind: 'working', elapsed: null });
    try {
      const source: ExportSource =
        effectiveSize === 'view'
          ? { kind: 'live', canvas: live! }
          : {
              kind: 'render',
              render: await loadRender(bgModule),
              config,
              size: SIZES[effectiveSize],
              interaction: simulatePointer ? bgModule.interaction : 'none',
            };
      const result =
        format === 'image'
          ? await exportImage({ source, background, signal: controller.signal })
          : await exportVideo({
              source,
              background,
              signal: controller.signal,
              seconds,
              onProgress: (elapsed) => setStatus({ kind: 'working', elapsed }),
            });
      downloadBlob(result.blob, `${bgModule.id}-${result.width}x${result.height}.${result.extension}`);
      setStatus({ kind: 'idle' });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setStatus({ kind: 'idle' });
      } else {
        console.error('Export failed', error);
        setStatus({ kind: 'error', message: text.exportFailed });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  const sizeOptions: Array<{ id: SizeId; label: string; aspect: [number, number] }> = [
    { id: 'view', label: text.exportSizeView, aspect: (() => {
      const live = liveSize();
      return live ? [live.width, live.height] : [16, 10];
    })() },
    { id: 'landscape', label: text.exportSizeLandscape, aspect: [16, 9] },
    { id: 'uhd', label: text.exportSizeUhd, aspect: [16, 9] },
    { id: 'square', label: text.exportSizeSquare, aspect: [1, 1] },
    { id: 'portrait', label: text.exportSizePortrait, aspect: [9, 16] },
  ];

  const hint =
    effectiveSize === 'view'
      ? format === 'video'
        ? text.exportHintViewVideo
        : text.exportHintView
      : text.exportHintFixed;

  let actionLabel = format === 'image' ? text.exportDownloadImage : text.exportRecordVideo;
  if (status.kind === 'working') {
    actionLabel =
      status.elapsed === null
        ? text.exportPreparing
        : text.exportRecording.replace('{elapsed}', String(Math.min(seconds, Math.floor(status.elapsed)))).replace('{total}', String(seconds));
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-[13px] font-medium text-[var(--text-muted)]">{text.exportFormat}</h2>
        <div className="flex gap-1" role="group" aria-label={text.exportFormat}>
          <Choice active={format === 'image'} onClick={() => setFormat('image')} disabled={busy}>
            {text.exportImage}
          </Choice>
          <Choice active={format === 'video'} onClick={() => setFormat('video')} disabled={busy || !videoType}>
            {text.exportVideo}
          </Choice>
        </div>
        {!videoType && <p className="text-[13px] text-[var(--text-muted)]">{text.exportNoVideo}</p>}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-[13px] font-medium text-[var(--text-muted)]">{text.exportSize}</h2>
        <div className="flex flex-col" role="group" aria-label={text.exportSize}>
          {sizeOptions.map((option) => {
            const usable = format === 'image' || option.id === 'view' || SIZES[option.id as Exclude<SizeId, 'view'>].videoOk;
            if (!usable) return null;
            const active = effectiveSize === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                disabled={busy}
                onClick={() => setSizeId(option.id)}
                className={`flex items-center gap-3 rounded-[3px] px-2.5 py-2 text-left text-[14px] transition-colors disabled:pointer-events-none ${
                  active ? 'bg-[var(--surface-soft)] text-[var(--text-main)]' : 'text-[var(--text-muted)] hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]'
                }`}
              >
                <AspectMark width={option.aspect[0]} height={option.aspect[1]} />
                <span className="flex-1">{option.label}</span>
                <span className="text-[13px] tabular-nums text-[var(--text-muted)]">{sizeLabel(option.id)}</span>
              </button>
            );
          })}
        </div>
      </section>

      {format === 'video' && (
        <section className="flex flex-col gap-3">
          <h2 className="text-[13px] font-medium text-[var(--text-muted)]">{text.exportLength}</h2>
          <div className="flex gap-1" role="group" aria-label={text.exportLength}>
            {LENGTHS.map((length) => (
              <Choice key={length} active={seconds === length} onClick={() => setSeconds(length)} disabled={busy}>
                {text.exportSeconds.replace('{n}', String(length))}
              </Choice>
            ))}
          </div>
        </section>
      )}

      {effectiveSize !== 'view' && bgModule.interaction !== 'none' && (
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="export-pointer" className="text-[14px] text-[var(--text-main)]">
            {bgModule.interaction === 'click' ? text.exportSimulateClicks : text.exportSimulatePointer}
          </label>
          <Switch
            id="export-pointer"
            checked={simulatePointer}
            disabled={busy}
            onCheckedChange={setSimulatePointer}
            className="data-[state=checked]:bg-[var(--accent-strong)]"
          />
        </div>
      )}

      <div className="flex flex-col gap-3">
        <p className="text-[14px] leading-relaxed text-[var(--text-muted)]">{hint}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={start}
            disabled={busy}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-[3px] bg-[var(--text-main)] px-4 py-2.5 text-[14px] font-medium text-[var(--bg-main)] transition-opacity hover:opacity-90 disabled:opacity-70"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : format === 'image' ? <Download className="h-4 w-4" /> : <Video className="h-4 w-4" />}
            <span className="tabular-nums" aria-live="polite">
              {actionLabel}
            </span>
          </button>
          {busy && (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="inline-flex items-center gap-2 rounded-[3px] border border-[var(--surface-border)] px-4 py-2.5 text-[14px] text-[var(--text-main)] transition-colors hover:bg-[var(--surface-soft)]"
            >
              <Square className="h-3.5 w-3.5" />
              {text.exportCancel}
            </button>
          )}
        </div>
        {status.kind === 'error' && (
          <p role="alert" className="text-[14px] text-[var(--danger)]">
            {status.message}
          </p>
        )}
      </div>
    </div>
  );
}
