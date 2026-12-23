import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface PixelFireConfig extends ConfigRecord {
  backgroundColor: string;
  edgeColor: string;
  midColor: string;
  coreColor: string;
  pixelSize: number;
  flameHeight: number;
  speed: number;
  wind: number;
  sparks: number;
  pointerHeat: number;
  pointerRadius: number;
}

export const defaultConfig: PixelFireConfig = {
  backgroundColor: '#0b0709',
  edgeColor: '#8f1d1d',
  midColor: '#f2711c',
  coreColor: '#ffe58a',
  pixelSize: 9,
  flameHeight: 0.6,
  speed: 1,
  wind: 0,
  sparks: 24,
  pointerHeat: 0.8,
  pointerRadius: 70,
};

export const pixelFireConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'edgeColor', label: 'Edge Color', type: 'color' },
  { id: 'midColor', label: 'Mid Color', type: 'color' },
  { id: 'coreColor', label: 'Core Color', type: 'color' },
  { id: 'pixelSize', label: 'Pixel Size', type: 'range', options: { min: 4, max: 24, step: 1 } },
  { id: 'flameHeight', label: 'Flame Height', type: 'range', options: { min: 0.1, max: 1, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0.2, max: 2, step: 0.05 } },
  { id: 'wind', label: 'Wind', type: 'range', options: { min: -1, max: 1, step: 0.05 } },
  { id: 'sparks', label: 'Sparks', type: 'range', options: { min: 0, max: 80, step: 1 } },
  { id: 'pointerHeat', label: 'Pointer Heat', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 20, max: 240, step: 5 } },
];
