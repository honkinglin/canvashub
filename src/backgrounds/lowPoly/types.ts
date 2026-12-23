import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface LowPolyConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  highlightColor: string;
  facetSize: number;
  irregularity: number;
  relief: number;
  speed: number;
  edgeOpacity: number;
  lightRadius: number;
  lightStrength: number;
}

export const defaultConfig: LowPolyConfig = {
  backgroundColor: '#0a1020',
  colorA: '#1f6a8c',
  colorB: '#7a3f9c',
  highlightColor: '#ffb38a',
  facetSize: 110,
  irregularity: 0.7,
  relief: 0.8,
  speed: 0.4,
  edgeOpacity: 0,
  lightRadius: 420,
  lightStrength: 0.6,
};

export const lowPolyConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'highlightColor', label: 'Highlight Color', type: 'color' },
  { id: 'facetSize', label: 'Facet Size', type: 'range', options: { min: 40, max: 260, step: 5 } },
  { id: 'irregularity', label: 'Irregularity', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'relief', label: 'Relief', type: 'range', options: { min: 0.1, max: 1.5, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'edgeOpacity', label: 'Edge Opacity', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'lightRadius', label: 'Light Radius', type: 'range', options: { min: 100, max: 1000, step: 10 } },
  { id: 'lightStrength', label: 'Light Strength', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
];
