import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface GlyphRainConfig extends ConfigRecord {
  charset: string;
  backgroundColor: string;
  glyphColor: string;
  headColor: string;
  accentColor: string;
  fontSize: number;
  speed: number;
  density: number;
  trail: number;
  pointerRadius: number;
}

export const defaultConfig: GlyphRainConfig = {
  charset: 'latin',
  backgroundColor: '#04070b',
  glyphColor: '#3fb8af',
  headColor: '#e6fffb',
  accentColor: '#ff7ab6',
  fontSize: 16,
  speed: 1,
  density: 0.7,
  trail: 0.08,
  pointerRadius: 110,
};

export const glyphRainConfigSchema: ConfigSchemaItem[] = [
  {
    id: 'charset',
    label: 'Character Set',
    type: 'select',
    options: { options: ['latin', 'digits', 'binary', 'hex', 'katakana', 'symbols'] },
  },
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'glyphColor', label: 'Glyph Color', type: 'color' },
  { id: 'headColor', label: 'Head Color', type: 'color' },
  { id: 'accentColor', label: 'Accent Color', type: 'color' },
  { id: 'fontSize', label: 'Font Size', type: 'range', options: { min: 10, max: 32, step: 1 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0.2, max: 3, step: 0.05 } },
  { id: 'density', label: 'Density', type: 'range', options: { min: 0.1, max: 1, step: 0.05 } },
  { id: 'trail', label: 'Trail Fade', type: 'range', options: { min: 0.02, max: 0.3, step: 0.01 } },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 0, max: 300, step: 5 } },
];
