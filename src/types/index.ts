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
   * Where effects that follow the pointer across the whole page listen for mouse/touch events.
   * Defaults to `window`; gallery thumbnails pass their own canvas so cards don't react to each other.
   */
  pointerTarget?: Window | HTMLElement;
}

export type CanvasRenderFunction<T = ConfigRecord> = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  config: T,
  options?: RenderOptions
) => { cleanup: () => void; updateConfig: (newConfig: T) => void };

export type EffectCategory = 'particles' | 'fireworks' | 'nature' | 'lines' | 'pixel' | 'text' | 'space';

/** Input the effect responds to: nothing, pointer movement, or clicks/taps. */
export type EffectInteraction = 'none' | 'hover' | 'click';

/** Main-thread cost of one frame at default settings (measured on an ~800x450 canvas). */
export type EffectCost = 'low' | 'medium' | 'high';

export interface BackgroundModule<T = ConfigRecord> {
  id: string;
  name: string;
  description: string;
  category: EffectCategory;
  interaction: EffectInteraction;
  cost: EffectCost;
  thumbnail?: string;
  configSchema: ConfigSchemaItem[];
  defaultConfig: T;
  render: CanvasRenderFunction<T>;
  generateCode: (config: T) => string;
}
