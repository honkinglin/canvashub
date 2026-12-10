import type {
  CanvasRenderFunction,
  ConfigRecord,
  ConfigSchemaItem,
  EffectCategory,
  EffectCost,
  EffectInteraction,
} from '../types';
import { afterWarmup, REDUCED_MOTION_QUERY } from '../runtime/still';

export type { ConfigRecord, ConfigSchemaItem, EffectCategory, EffectCost, EffectInteraction };

/** A named look for an effect, applied on top of its default config. */
export interface Preset<T extends object = ConfigRecord, P extends string = string> {
  name: P;
  config: Partial<T>;
}

/** One background effect, as imported from `canvashub/effects/<id>`. */
export interface Effect<T extends object = ConfigRecord, P extends string = string> {
  id: string;
  name: string;
  description: string;
  category: EffectCategory;
  /** What input the effect reacts to: nothing, pointer movement or clicks/taps. */
  interaction: EffectInteraction;
  /** Main-thread cost of one frame at default settings. */
  cost: EffectCost;
  defaultConfig: T;
  /** Describes every config key: its type, label and allowed range. */
  configSchema: ConfigSchemaItem[];
  presets: Preset<T, P>[];
  render: CanvasRenderFunction<T>;
}

/** The config type of an effect: `ConfigOf<typeof auroraVeil>`. */
export type ConfigOf<E> = E extends Effect<infer T, string> ? T : never;
/** The preset names of an effect: `PresetOf<typeof auroraVeil>`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- config is invariant; only P matters here
export type PresetOf<E> = E extends Effect<any, infer P> ? P : never;

export interface ConfigOptions<T extends object, P extends string> {
  /** Start from this preset instead of the default look. Matched by name, ignoring case. */
  preset?: P;
  /** Values to override, on top of the default config or the preset. */
  config?: Partial<T>;
}

export interface MountOptions<T extends object, P extends string> extends ConfigOptions<T, P> {
  /**
   * What the canvas fills. `'parent'` follows its parent element (give the parent a size);
   * `'window'` follows the viewport. Defaults to `'window'` when the canvas sits directly in
   * `<body>`, otherwise `'parent'`.
   */
  size?: 'parent' | 'window';
  /**
   * Backing-store pixels per CSS pixel. Defaults to `window.devicePixelRatio`, capped at
   * `maxPixelRatio`. Lower it to save work.
   */
  pixelRatio?: number;
  /**
   * Upper limit for the default `pixelRatio`. Defaults to `2`: on 3x phone screens the effect
   * then draws less than half the pixels and looks nearly the same.
   */
  maxPixelRatio?: number;
  /**
   * When the visitor has asked for reduced motion, show a still frame instead of the animation.
   * Defaults to `true`; it follows the setting if it changes while the page is open.
   */
  respectReducedMotion?: boolean;
  /** Stop drawing while the canvas is scrolled out of view, and start again when it returns. Defaults to `true`. */
  pauseOffscreen?: boolean;
  /**
   * Where pointer and touch events are read from. Defaults to `window`, so effects still react
   * when page content sits on top of the canvas. Pass the canvas to react only to it.
   */
  pointerTarget?: Window | HTMLElement;
}

export interface MountedEffect<T extends object, P extends string> {
  /** The config currently in use. */
  readonly config: T;
  /** Change some values; the rest stay as they are. */
  update(config: Partial<T>): void;
  /**
   * Switch to a preset, or back to the default look with `null`, then apply `config` on top.
   * Clears earlier `update` changes.
   */
  setPreset(preset: P | null, config?: Partial<T>): void;
  /** Whether the effect is animating now: not stopped for reduced motion, offscreen or by `destroy`. */
  readonly playing: boolean;
  /** Stop the animation and remove every listener. The canvas is left as it is. */
  destroy(): void;
}

/** Typed helper used by the effect entry points. */
export const defineEffect = <T extends object, P extends string>(effect: Effect<T, P>) => effect;

/** Looks up a preset by name, ignoring case. */
export const findPreset = <T extends object, P extends string>(effect: Effect<T, P>, name: string) => {
  const wanted = name.trim().toLowerCase();
  return effect.presets.find((preset) => preset.name.toLowerCase() === wanted);
};

/** The full config an effect would run with: defaults, then the preset, then your overrides. */
export const resolveConfig = <T extends object, P extends string>(
  effect: Effect<T, P>,
  { preset, config }: ConfigOptions<T, P> = {}
): T => {
  let presetConfig: Partial<T> = {};
  if (preset) {
    const found = findPreset(effect, preset);
    if (found) presetConfig = found.config;
    else console.warn(`CanvasHub: "${effect.id}" has no preset named "${preset}"`);
  }
  return { ...effect.defaultConfig, ...presetConfig, ...config } as T;
};

/**
 * Starts an effect on a canvas and keeps the canvas sized to its parent or the window.
 *
 * ```ts
 * const bg = mount(document.querySelector('canvas')!, auroraVeil, { preset: 'Arctic' });
 * bg.update({ speed: 0.8 });
 * ```
 */
export function mount<T extends object, P extends string>(
  canvas: HTMLCanvasElement,
  effect: Effect<T, P>,
  options: MountOptions<T, P> = {}
): MountedEffect<T, P> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CanvasHub: 2D canvas context is not available');

  const parent = canvas.parentElement;
  const size = options.size ?? (!parent || parent === document.body ? 'window' : 'parent');
  if (getComputedStyle(canvas).display === 'inline') canvas.style.display = 'block';

  const pixelRatio = () => options.pixelRatio ?? Math.min(window.devicePixelRatio || 1, options.maxPixelRatio ?? 2);
  const motionQuery = options.respectReducedMotion === false ? null : window.matchMedia(REDUCED_MOTION_QUERY);

  let config = resolveConfig(effect, options);
  let controller: ReturnType<Effect<T, P>['render']> | null = null;
  /** The ratio the running effect was started with; it reads the canvas size through it. */
  let startedRatio = 0;
  let cancelWarmup: (() => void) | null = null;
  let frozen = false;
  let onScreen = true;
  let destroyed = false;

  const stop = () => {
    cancelWarmup?.();
    cancelWarmup = null;
    controller?.cleanup();
    controller = null;
    frozen = false;
  };

  /** (Re)starts the effect, or draws a still frame when motion is reduced. */
  const start = () => {
    stop();
    if (destroyed || !onScreen) return;
    startedRatio = pixelRatio();
    const running = effect.render(canvas, ctx, config, {
      pointerTarget: options.pointerTarget ?? window,
      pixelRatio: startedRatio,
    });
    controller = running;
    if (motionQuery?.matches) {
      cancelWarmup = afterWarmup(canvas, () => {
        cancelWarmup = null;
        running.cleanup();
        controller = null;
        frozen = true;
      });
    }
  };

  const resize = (width: number, height: number) => {
    const ratio = pixelRatio();
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Resizing clears the canvas, so a still frame is drawn again; a running effect adapts on
    // its next frame unless the pixel ratio it was started with changed (browser zoom).
    if (frozen || (controller && ratio !== startedRatio)) start();
  };

  const cleanups: (() => void)[] = [];
  if (size === 'parent' && parent) {
    const measure = () => {
      const rect = parent.getBoundingClientRect();
      resize(rect.width, rect.height);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    measure();
    cleanups.push(() => observer.disconnect());
  } else {
    const onResize = () => resize(window.innerWidth, window.innerHeight);
    onResize();
    window.addEventListener('resize', onResize);
    cleanups.push(() => window.removeEventListener('resize', onResize));
  }

  if (options.pauseOffscreen !== false && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      const visible = Boolean(entry?.isIntersecting);
      if (visible === onScreen) return;
      onScreen = visible;
      if (visible) start();
      else stop();
    });
    observer.observe(canvas);
    cleanups.push(() => observer.disconnect());
  }

  if (motionQuery) {
    const onChange = () => {
      if (onScreen) start();
    };
    motionQuery.addEventListener('change', onChange);
    cleanups.push(() => motionQuery.removeEventListener('change', onChange));
  }

  start();

  const apply = (next: T) => {
    if (destroyed) return;
    config = next;
    // A frozen still is redrawn with the new look; an offscreen effect picks it up when it returns.
    if (controller && !cancelWarmup) controller.updateConfig(next);
    else if (onScreen) start();
  };

  return {
    get config() {
      return config;
    },
    get playing() {
      return Boolean(controller) && !cancelWarmup;
    },
    update: (changes) => apply({ ...config, ...changes }),
    setPreset: (preset, overrides) => apply(resolveConfig(effect, { preset: preset ?? undefined, config: overrides })),
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      for (const cleanup of cleanups) cleanup();
      stop();
    },
  };
}
