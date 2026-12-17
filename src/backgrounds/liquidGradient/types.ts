import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface LiquidGradientConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  scale: number;
  speed: number;
  warp: number;
  pointerSwirl: number;
  pointerRadius: number;
}

export const defaultConfig: LiquidGradientConfig = {
  backgroundColor: '#120c2b',
  colorA: '#4338ca',
  colorB: '#db2777',
  colorC: '#fbbf77',
  scale: 1,
  speed: 0.35,
  warp: 1.4,
  pointerSwirl: 0.8,
  pointerRadius: 260,
};

export const liquidGradientConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'colorC', label: 'Color C', type: 'color' },
  { id: 'scale', label: 'Scale', type: 'range', options: { min: 0.3, max: 3, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'warp', label: 'Warp', type: 'range', options: { min: 0, max: 2.5, step: 0.05 } },
  { id: 'pointerSwirl', label: 'Pointer Swirl', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 60, max: 600, step: 10 } },
];
