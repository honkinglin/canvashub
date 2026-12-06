import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface TopoLinesConfig extends ConfigRecord {
  backgroundColor: string;
  lineColor: string;
  accentColor: string;
  levels: number;
  accentEvery: number;
  cellSize: number;
  noiseScale: number;
  speed: number;
  lineWidth: number;
  lineOpacity: number;
  pointerHill: number;
  pointerRadius: number;
}

export const defaultConfig: TopoLinesConfig = {
  backgroundColor: '#0a0f14',
  lineColor: '#6fb7d6',
  accentColor: '#f2c46d',
  levels: 14,
  accentEvery: 5,
  cellSize: 12,
  noiseScale: 1.6,
  speed: 0.3,
  lineWidth: 1,
  lineOpacity: 0.7,
  pointerHill: 0.7,
  pointerRadius: 180,
};

export const topoLinesConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'lineColor', label: 'Line Color', type: 'color' },
  { id: 'accentColor', label: 'Accent Color', type: 'color' },
  { id: 'levels', label: 'Contour Levels', type: 'range', options: { min: 3, max: 30, step: 1 } },
  { id: 'accentEvery', label: 'Accent Every', type: 'range', options: { min: 0, max: 10, step: 1 } },
  { id: 'cellSize', label: 'Cell Size', type: 'range', options: { min: 6, max: 32, step: 1 } },
  { id: 'noiseScale', label: 'Noise Scale', type: 'range', options: { min: 0.4, max: 6, step: 0.1 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'lineWidth', label: 'Line Width', type: 'range', options: { min: 0.5, max: 3, step: 0.1 } },
  { id: 'lineOpacity', label: 'Line Opacity', type: 'range', options: { min: 0.1, max: 1, step: 0.05 } },
  { id: 'pointerHill', label: 'Pointer Hill', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 40, max: 500, step: 5 } },
];
