import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface SilkWavesConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  layers: number;
  amplitude: number;
  speed: number;
  opacity: number;
  sheen: number;
}

export const defaultConfig: SilkWavesConfig = {
  backgroundColor: '#0b1020',
  colorA: '#3b82f6',
  colorB: '#a855f7',
  colorC: '#f472b6',
  layers: 6,
  amplitude: 0.5,
  speed: 0.4,
  opacity: 0.5,
  sheen: 0.5,
};

export const silkWavesConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'colorC', label: 'Color C', type: 'color' },
  { id: 'layers', label: 'Layers', type: 'range', options: { min: 2, max: 12, step: 1 } },
  { id: 'amplitude', label: 'Amplitude', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'opacity', label: 'Layer Opacity', type: 'range', options: { min: 0.05, max: 0.9, step: 0.05 } },
  { id: 'sheen', label: 'Sheen', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
];
