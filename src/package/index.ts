import type {
  CanvasRenderFunction,
  ConfigRecord,
  ConfigSchemaItem,
  EffectCategory,
  EffectCost,
  EffectInteraction,
} from '../types';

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
  /** Backing-store pixels per CSS pixel. Defaults to `window.devicePixelRatio`; lower it to save work. */
  pixelRatio?: number;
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

  const resize = (width: number, height: number) => {
    const ratio = options.pixelRatio ?? (window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  let stopResizing: () => void;
  if (size === 'parent' && parent) {
    const observer = new ResizeObserver(() => {
      const rect = parent.getBoundingClientRect();
      resize(rect.width, rect.height);
    });
    observer.observe(parent);
    const rect = parent.getBoundingClientRect();
    resize(rect.width, rect.height);
    stopResizing = () => observer.disconnect();
  } else {
    const onResize = () => resize(window.innerWidth, window.innerHeight);
    onResize();
    window.addEventListener('resize', onResize);
    stopResizing = () => window.removeEventListener('resize', onResize);
  }

  let config = resolveConfig(effect, options);
  const controller = effect.render(canvas, ctx, config, {
    pointerTarget: options.pointerTarget ?? window,
    pixelRatio: options.pixelRatio,
  });
  let destroyed = false;

  const apply = (next: T) => {
    if (destroyed) return;
    config = next;
    controller.updateConfig(next);
  };

  return {
    get config() {
      return config;
    },
    update: (changes) => apply({ ...config, ...changes }),
    setPreset: (preset, overrides) => apply(resolveConfig(effect, { preset: preset ?? undefined, config: overrides })),
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      stopResizing();
      controller.cleanup();
    },
  };
}
