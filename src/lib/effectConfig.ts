import type { ConfigRecord, ConfigSchemaItem, ConfigValue } from '../types';
import { hexToRgb } from '../runtime/color';

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const parseValue = (item: ConfigSchemaItem, raw: string): ConfigValue | undefined => {
  switch (item.type) {
    case 'range':
    case 'number': {
      const value = Number(raw);
      if (!Number.isFinite(value)) return undefined;
      const { min = -Infinity, max = Infinity } = item.options ?? {};
      return Math.min(max, Math.max(min, value));
    }
    case 'boolean':
      return raw === 'true' ? true : raw === 'false' ? false : undefined;
    case 'color':
      return HEX_COLOR.test(raw) ? raw : undefined;
    case 'select':
      return item.options?.options?.includes(raw) ? raw : undefined;
    case 'text':
      return raw.slice(0, 200);
  }
};

/** Defaults overridden by any valid `?<configId>=<value>` in the URL. */
export function configFromParams(schema: ConfigSchemaItem[], defaults: ConfigRecord, params: URLSearchParams) {
  const config: ConfigRecord = { ...defaults };
  for (const item of schema) {
    const raw = params.get(item.id);
    if (raw === null) continue;
    const value = parseValue(item, raw);
    if (value !== undefined) config[item.id] = value;
  }
  return config;
}

/** Only values that differ from the defaults, so shared links stay short. */
export function configToParams(schema: ConfigSchemaItem[], defaults: ConfigRecord, config: ConfigRecord) {
  const params = new URLSearchParams();
  for (const item of schema) {
    const value = config[item.id];
    if (value === undefined || value === defaults[item.id]) continue;
    params.set(item.id, String(value));
  }
  return params;
}

const snap = (value: number, min: number, step: number) => {
  const snapped = min + Math.round((value - min) / step) * step;
  const decimals = (String(step).split('.')[1] ?? '').length;
  return Number(snapped.toFixed(decimals));
};

const hslToHex = (h: number, s: number, l: number) => {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
};

/** 0 (black) to 255 (white). */
export const luminance = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const isDarkColor = (hex: string) => luminance(hex) < 140;

/**
 * A new variation that stays recognisable: numbers are scaled ×0.6–1.6 around the
 * default, colors get a fresh harmonious palette, and switches, text
 * and selects keep their defaults so the effect never turns off its own motion.
 */
export function randomizeConfig(schema: ConfigSchemaItem[], defaults: ConfigRecord) {
  const config: ConfigRecord = { ...defaults };
  const baseHue = Math.random() * 360;
  let colorIndex = 0;

  for (const item of schema) {
    const fallback = defaults[item.id];
    if ((item.type === 'range' || item.type === 'number') && typeof fallback === 'number') {
      const { min = 0, max = Math.max(1, fallback * 2), step = 0.01 } = item.options ?? {};
      // Scale around the default so small values (sizes, speeds) keep their character;
      // a zero default gets a small step within its range instead.
      const next =
        fallback === 0 ? min + (max - min) * Math.random() * 0.2 : fallback * (0.6 + Math.random());
      config[item.id] = snap(Math.min(max, Math.max(min, next)), min, step);
    } else if (item.type === 'color' && typeof fallback === 'string') {
      if (item.id === 'backgroundColor') {
        config[item.id] = isDarkColor(fallback)
          ? hslToHex(baseHue, 0.35, 0.04 + Math.random() * 0.06)
          : hslToHex(baseHue, 0.3, 0.94 + Math.random() * 0.04);
      } else {
        // Golden-angle steps give distinct but related hues.
        const hue = (baseHue + 40 + colorIndex * 137.5) % 360;
        config[item.id] = hslToHex(hue, 0.65 + Math.random() * 0.25, 0.55 + Math.random() * 0.15);
        colorIndex += 1;
      }
    }
  }
  return config;
}
