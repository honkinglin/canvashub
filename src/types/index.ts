export type ConfigType = 'number' | 'range' | 'color' | 'boolean' | 'select' | 'text';
export type ConfigValue = number | string | boolean;
export type ConfigRecord = Record<string, ConfigValue>;

export interface ConfigOptions {
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
}

export interface ConfigSchemaItem {
  id: string;
  label: string;
  type: ConfigType;
  options?: ConfigOptions;
}

export interface RenderOptions {
  /**
   * Where the effect listens for mouse/touch events. Defaults to where it normally listens
   * (its canvas, or `window` for effects that follow the pointer across the page). The gallery
   * passes its own target and forwards scaled events into it.
   */
  pointerTarget?: Window | HTMLElement | EventTarget;
  /**
   * Backing-store pixels per CSS pixel. Defaults to `window.devicePixelRatio`; the gallery
   * passes its own so a card can render a page-sized scene into a small, scaled-down canvas.
   */
  pixelRatio?: number;
}

export type CanvasRenderFunction<T = ConfigRecord> = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  config: T,
  options?: RenderOptions
) => { cleanup: () => void; updateConfig: (newConfig: T) => void };

export type EffectCategory =
  | 'gradient'
  | 'particles'
  | 'fireworks'
  | 'nature'
  | 'lines'
  | 'geometry'
  | 'pixel'
  | 'text'
  | 'space';

/** Input the effect responds to: nothing, pointer movement, or clicks/taps. */
export type EffectInteraction = 'none' | 'hover' | 'click';

/** Main-thread cost of one frame at default settings (measured on an ~800x450 canvas). */
export type EffectCost = 'low' | 'medium' | 'high';

/** A curated look for an effect: applied on top of its default config. */
export interface EffectPreset<T = ConfigRecord> {
  /** English name; translated through the preset name map in i18n. */
  name: string;
  config: Partial<T>;
}

export interface BackgroundModule<T = ConfigRecord> {
  id: string;
  name: string;
  description: string;
  category: EffectCategory;
  interaction: EffectInteraction;
  cost: EffectCost;
  /** The day it joined the collection (YYYY-MM-DD), for sorting by newest. */
  added: string;
  thumbnail?: string;
  configSchema: ConfigSchemaItem[];
  defaultConfig: T;
  /** Alternative looks offered next to the default one. */
  presets?: EffectPreset<T>[];
  /** Loads the drawing code on demand, so a page only downloads the effects it shows. */
  loadRender: () => Promise<CanvasRenderFunction<T>>;
  /** Loads the snippet generator on demand: it embeds the bundled runtime source as a string. */
  loadCodegen: () => Promise<(config: T) => string>;
}
