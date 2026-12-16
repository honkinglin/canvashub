import type { CanvasRenderFunction, ConfigRecord, EffectInteraction } from '../types';
import { startAutoplay } from './autoplay';

/** A scene `width` x `height` CSS pixels, rendered at `pixelRatio` output pixels per CSS pixel. */
export interface ExportSize {
  width: number;
  height: number;
  pixelRatio: number;
}

/** Where frames come from: the canvas already on the page, or a fresh run at a fixed size. */
export type ExportSource =
  | { kind: 'live'; canvas: HTMLCanvasElement }
  | {
      kind: 'render';
      render: CanvasRenderFunction<ConfigRecord>;
      config: ConfigRecord;
      size: ExportSize;
      /** Drive hover and click effects with a simulated pointer, as gallery thumbnails do. */
      interaction: EffectInteraction;
    };

export interface ExportOptions {
  source: ExportSource;
  /** Painted under every frame, so effects that leave parts of the canvas clear export as seen. */
  background: string;
  signal?: AbortSignal;
}

/**
 * How long a fresh run plays unseen before its frames are used, so trails and particles build up.
 * Counted in frames as well as time: effects clamp their time step, so a slow or throttled
 * page needs the frames, not just the seconds.
 */
const WARMUP_MS = 1500;
const WARMUP_FRAMES = 90;
const FPS = 60;

const VIDEO_TYPES = ['video/mp4;codecs=avc1.640033', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];

/** The best video type this browser can record, or null when it cannot record a canvas at all. */
const warmUp = (signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const started = performance.now();
    let frames = 0;
    let id = requestAnimationFrame(function tick(now) {
      frames += 1;
      if (frames >= WARMUP_FRAMES && now - started >= WARMUP_MS) {
        signal?.removeEventListener('abort', onAbort);
        resolve();
        return;
      }
      id = requestAnimationFrame(tick);
    });
    const onAbort = () => {
      cancelAnimationFrame(id);
      reject(abortError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });

export function pickVideoType(): string | null {
  if (typeof MediaRecorder === 'undefined' || typeof HTMLCanvasElement.prototype.captureStream !== 'function') return null;
  return VIDEO_TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

export const videoExtension = (type: string) => (type.startsWith('video/mp4') ? 'mp4' : 'webm');

const abortError = () => new DOMException('Export cancelled', 'AbortError');

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(abortError());
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });

/**
 * Runs the effect on a canvas of its own, kept in the document (some effects read its CSS size
 * and the pointer driver reads its position) but invisible and out of the way.
 */
function startHiddenRun(source: Extract<ExportSource, { kind: 'render' }>) {
  const { width, height, pixelRatio } = source.size;
  const holder = document.createElement('div');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;z-index:-1';
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  canvas.style.cssText = `display:block;width:${width}px;height:${height}px`;
  holder.appendChild(canvas);
  document.body.appendChild(holder);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    holder.remove();
    throw new Error('2D canvas is not available');
  }
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  // A private target: the visitor's own pointer never reaches this run.
  const pointerTarget = new EventTarget();
  const controller = source.render(canvas, ctx, { ...source.config }, { pointerTarget, pixelRatio });
  const driver = startAutoplay(canvas, source.interaction, pointerTarget);

  return {
    canvas,
    stop: () => {
      driver.stop();
      controller.cleanup();
      holder.remove();
    },
  };
}

/** Even sizes keep H.264 encoders happy; images use the same so both match. */
const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

function makeFrameCanvas(from: HTMLCanvasElement, background: string) {
  const frame = document.createElement('canvas');
  frame.width = even(from.width);
  frame.height = even(from.height);
  const ctx = frame.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  const paint = () => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, frame.width, frame.height);
    ctx.drawImage(from, 0, 0, frame.width, frame.height);
  };
  return { frame, paint };
}

const toPng = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image'))), 'image/png');
  });

export interface ExportResult {
  blob: Blob;
  width: number;
  height: number;
  extension: string;
}

/** One frame as a PNG. */
export async function exportImage({ source, background, signal }: ExportOptions): Promise<ExportResult> {
  const run = source.kind === 'render' ? startHiddenRun(source) : null;
  try {
    if (run) await warmUp(signal);
    const { frame, paint } = makeFrameCanvas(run?.canvas ?? (source as Extract<ExportSource, { kind: 'live' }>).canvas, background);
    paint();
    const blob = await toPng(frame);
    return { blob, width: frame.width, height: frame.height, extension: 'png' };
  } finally {
    run?.stop();
  }
}

/** A clip `seconds` long, as MP4 where the browser can record it and WebM otherwise. */
export async function exportVideo({
  source,
  background,
  signal,
  seconds,
  onProgress,
}: ExportOptions & { seconds: number; onProgress?: (elapsed: number) => void }): Promise<ExportResult> {
  const type = pickVideoType();
  if (!type) throw new Error('This browser cannot record video');

  const run = source.kind === 'render' ? startHiddenRun(source) : null;
  let frameId = 0;
  try {
    if (run) await warmUp(signal);
    const from = run?.canvas ?? (source as Extract<ExportSource, { kind: 'live' }>).canvas;
    const { frame, paint } = makeFrameCanvas(from, background);
    paint();
    const loop = () => {
      paint();
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);

    const stream = frame.captureStream(FPS);
    // About 0.06 bits per pixel per frame: clean gradients, and a 1080p clip of a few MB a second.
    const bitrate = Math.min(20_000_000, Math.max(4_000_000, Math.round(frame.width * frame.height * FPS * 0.06)));
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: bitrate });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    recorder.start(250);
    const started = performance.now();
    const ticker = window.setInterval(() => onProgress?.((performance.now() - started) / 1000), 200);
    try {
      await wait(seconds * 1000, signal);
    } finally {
      window.clearInterval(ticker);
      if (recorder.state !== 'inactive') recorder.stop();
      stream.getTracks().forEach((track) => track.stop());
      await stopped;
    }

    return { blob: new Blob(chunks, { type: type.split(';')[0] }), width: frame.width, height: frame.height, extension: videoExtension(type) };
  } finally {
    cancelAnimationFrame(frameId);
    run?.stop();
  }
}

/** Saves a blob through a temporary download link. */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
