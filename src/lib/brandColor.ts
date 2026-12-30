import type { BackgroundModule, ConfigRecord } from '../types';
import { hexToRgb } from '../runtime/color';
import { configToParams } from './effectConfig';

type Effect = Pick<BackgroundModule<ConfigRecord>, 'id' | 'configSchema' | 'defaultConfig'>;

/** Lightness 0–1, chroma 0–0.4 or so, hue in degrees (OKLCH: equal steps look equal, whatever the hue). */
interface Lch {
  l: number;
  c: number;
  h: number;
}

/** What the color picker opens on before a color was chosen. */
export const FIRST_BRAND_COLOR = '#2563eb';

/**
 * The setting that takes the visitor's color itself; the effect's other colors follow it.
 * Effects not listed use their most colorful setting besides the background.
 */
const LEAD: Record<string, string> = {
  'edge-link': 'lineColor',
  'glitch-text': 'colorA',
  'glyph-rain': 'glyphColor',
  'ink-wash': 'inkColor',
  'iso-blocks': 'highColor',
  'meteor-shower': 'skyGlowColor',
  'pixel-fire': 'midColor',
  'retro-horizon': 'gridColor',
  'spiral-galaxy': 'armColor',
  'topo-lines': 'lineColor',
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

const toLch = (hex: string): Lch => {
  const rgb = hexToRgb(hex);
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: (Math.atan2(bb, a) * 180) / Math.PI,
  };
};

const toLinearRgb = ({ l, c, h }: Lch) => {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
};

/** Colors a screen can't show keep their hue and lightness and lose just enough chroma. */
const toHex = (color: Lch) => {
  const shows = (c: number) => toLinearRgb({ ...color, c }).every((v) => v > -0.0005 && v < 1.0005);
  let c = color.c;
  if (!shows(c)) {
    let low = 0;
    for (let i = 0; i < 12; i += 1) {
      const mid = (low + c) / 2;
      if (shows(mid)) low = mid;
      else c = mid;
    }
    c = low;
  }
  const channels = toLinearRgb({ ...color, c }).map((v) =>
    Math.round(clamp(fromLinear(clamp(v, 0, 1)), 0, 1) * 255)
      .toString(16)
      .padStart(2, '0')
  );
  return `#${channels.join('')}`;
};

const NEUTRAL = 0.07;

/** Shortest way round the color wheel, -180 to 180. */
const hueBetween = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

/** `rrggbb` as in the address, to `#rrggbb`; anything else is no color. */
export const parseBrand = (value: unknown) => (typeof value === 'string' && /^#?[0-9a-f]{6}$/i.test(value) ? `#${value.replace('#', '').toLowerCase()}` : null);

const colorIds = (effect: Effect) => effect.configSchema.filter((item) => item.type === 'color' && item.id !== 'backgroundColor').map((item) => item.id);

/** The setting that takes the visitor's color. */
export const leadColor = (effect: Effect): string | undefined => {
  const chroma = (key: string) => toLch(String(effect.defaultConfig[key])).c;
  return LEAD[effect.id] ?? colorIds(effect).sort((a, b) => chroma(b) - chroma(a))[0];
};

/**
 * The effect's default look in the visitor's color. The lead color becomes theirs, moved
 * towards the original's lightness only as far as the effect needs to stay visible. The rest keep their
 * place around it, in hues drawn close, so the picture keeps its depth. Whites stay white.
 */
export function brandConfig(effect: Effect, brand: string): ConfigRecord {
  const { configSchema, defaultConfig } = effect;
  const config: ConfigRecord = { ...defaultConfig };
  const target = toLch(brand);
  const grey = target.c < 0.02;

  // Some effects draw a rainbow of their own unless told to use one color.
  if (configSchema.some((item) => item.id === 'colorMode')) config.colorMode = 'fixed';
  if ('hueMin' in config && 'hueMax' in config) {
    const { r, g, b } = hexToRgb(brand);
    const hue = (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI;
    const middle = clamp(Math.round((hue + 360) % 360), 12, 348);
    config.hueMin = middle - 12;
    config.hueMax = middle + 12;
    config.hueSaturation = Math.round(clamp(target.c / 0.12, 0, 1) * 100);
  }

  const ids = colorIds(effect);
  const original = (key: string) => toLch(String(defaultConfig[key]));
  const ground = original('backgroundColor');
  const leadId = leadColor(effect);
  const strength = clamp(target.c / 0.16, 0, 1.15);

  if (leadId) {
    const lead = original(leadId);
    const colorful = lead.c >= NEUTRAL;
    // A white dot or black ink has no color to lose, so it may move further to show one.
    const reach = colorful ? 0.13 : 0.3;
    const l = clamp(target.l, lead.l - (lead.l > ground.l ? reach : 0.18), lead.l + (lead.l > ground.l ? 0.18 : reach));
    const turns = new Map(
      ids.map((key) => {
        const own = original(key);
        return [key, own.c >= NEUTRAL && colorful ? clamp(hueBetween(lead.h, own.h) * 0.22, -28, 28) : 0];
      })
    );
    // Hues that all lie to one side of the lead would pull the picture away from it, so they are centered.
    const drift = [...turns.values()].reduce((sum, turn) => sum + turn, 0) / ids.length;
    for (const key of ids) {
      if (key === leadId) {
        config[key] = Math.abs(l - target.l) < 0.001 ? brand : toHex({ ...target, l });
        continue;
      }
      const own = original(key);
      const turn = turns.get(key)! - (own.c >= NEUTRAL ? drift : 0);
      config[key] = toHex({ l: clamp(own.l + (l - lead.l) * 0.4, 0, 1), c: own.c * strength, h: target.h + turn });
    }
  }
  config.backgroundColor = toHex({ l: ground.l, c: grey ? 0 : ground.c * Math.min(1, strength), h: target.h });
  return config;
}

/** The query that opens an effect's page in the visitor's color. */
export const brandSearch = (effect: Effect, brand: string | null) =>
  brand ? `?${configToParams(effect.configSchema, effect.defaultConfig, brandConfig(effect, brand))}` : '';
