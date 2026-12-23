import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface GlitchTextConfig extends ConfigRecord {
  text: string;
  backgroundColor: string;
  textColor: string;
  colorA: string;
  colorB: string;
  textSize: number;
  intensity: number;
  glitchRate: number;
  colorSplit: number;
  scanlines: number;
  pointerRadius: number;
}

export const defaultConfig: GlitchTextConfig = {
  text: 'SIGNAL LOST',
  backgroundColor: '#08080c',
  textColor: '#f4f4f5',
  colorA: '#ff2d6f',
  colorB: '#19e3ff',
  textSize: 0.8,
  intensity: 0.5,
  glitchRate: 0.5,
  colorSplit: 5,
  scanlines: 0.35,
  pointerRadius: 160,
};

export const glitchTextConfigSchema: ConfigSchemaItem[] = [
  { id: 'text', label: 'Text', type: 'text' },
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'textColor', label: 'Text Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'textSize', label: 'Text Size', type: 'range', options: { min: 0.2, max: 1, step: 0.05 } },
  { id: 'intensity', label: 'Intensity', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'glitchRate', label: 'Glitches per Second', type: 'range', options: { min: 0, max: 1.5, step: 0.05 } },
  { id: 'colorSplit', label: 'Color Split', type: 'range', options: { min: 0, max: 24, step: 1 } },
  { id: 'scanlines', label: 'Scanlines', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 0, max: 400, step: 10 } },
];
