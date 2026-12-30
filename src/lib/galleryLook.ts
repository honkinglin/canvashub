import type { BackgroundModule, ConfigRecord } from '../types';
import { brandConfig, parseBrand } from './brandColor';
import { configToParams, isDarkColor, luminance } from './effectConfig';

type Effect = BackgroundModule<ConfigRecord>;

/** How the visitor asked the gallery to show the effects. It follows them to the detail pages. */
export interface GalleryLook {
  /** The color of their site, as `#rrggbb`. */
  brand: string | null;
  /** Looks with a light background, for effects that have one. */
  light: boolean;
}

const backgroundOf = (config: ConfigRecord) => String(config.backgroundColor);

/** The default look if its background is light, else the preset with the lightest one, if any is light. */
export const lightLook = (effect: Effect): ConfigRecord | null => {
  if (!isDarkColor(backgroundOf(effect.defaultConfig))) return effect.defaultConfig;
  const light = (effect.presets ?? [])
    .map((preset) => ({ ...effect.defaultConfig, ...preset.config }) as ConfigRecord)
    .filter((config) => !isDarkColor(backgroundOf(config)))
    .sort((a, b) => luminance(backgroundOf(b)) - luminance(backgroundOf(a)));
  return light[0] ?? null;
};

export const lookConfig = (effect: Effect, { brand, light }: GalleryLook): ConfigRecord => {
  const base = (light && lightLook(effect)) || effect.defaultConfig;
  return brand ? brandConfig(effect, brand, base) : base;
};

/** The query that opens an effect's page in this look. */
export const lookSearch = (effect: Effect, look: GalleryLook) => {
  const params = configToParams(effect.configSchema, effect.defaultConfig, lookConfig(effect, look)).toString();
  return params && `?${params}`;
};

/** Reads the look carried in the history state of a link. */
export const lookFromState = (state: unknown): GalleryLook => {
  const { brand, light } = (state ?? {}) as { brand?: unknown; light?: unknown };
  return { brand: parseBrand(brand), light: light === true };
};

export const lookFromGallery = (params: URLSearchParams): GalleryLook => ({
  brand: parseBrand(params.get('color')),
  light: params.get('bg') === 'light',
});

/** The query that brings the gallery back in this look. */
export const gallerySearch = ({ brand, light }: GalleryLook) => {
  const params = new URLSearchParams({ ...(brand && { color: brand.slice(1) }), ...(light && { bg: 'light' }) }).toString();
  return params && `?${params}`;
};
