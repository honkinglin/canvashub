import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface FirefliesConfig extends ConfigRecord {
  backgroundColor: string;
  horizonColor: string;
  grassColor: string;
  fireflyColor: string;
  fireflyCount: number;
  fireflySize: number;
  glow: number;
  speed: number;
  blinkSpeed: number;
  sync: number;
  grassHeight: number;
  wind: number;
  pointerPull: number;
}

export const defaultConfig: FirefliesConfig = {
  backgroundColor: '#050b16',
  horizonColor: '#1d4a4a',
  grassColor: '#030807',
  fireflyColor: '#e6ff6a',
  fireflyCount: 90,
  fireflySize: 1.2,
  glow: 1,
  speed: 1,
  blinkSpeed: 1,
  sync: 0.35,
  grassHeight: 0.24,
  wind: 0.5,
  pointerPull: 0.6,
};

export const firefliesConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Sky Color', type: 'color' },
  { id: 'horizonColor', label: 'Horizon Glow', type: 'color' },
  { id: 'grassColor', label: 'Grass Color', type: 'color' },
  { id: 'fireflyColor', label: 'Firefly Color', type: 'color' },
  { id: 'fireflyCount', label: 'Firefly Count', type: 'range', options: { min: 5, max: 300, step: 5 } },
  { id: 'fireflySize', label: 'Firefly Size', type: 'range', options: { min: 0.4, max: 3, step: 0.05 } },
  { id: 'glow', label: 'Glow', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0.1, max: 3, step: 0.05 } },
  { id: 'blinkSpeed', label: 'Blink Speed', type: 'range', options: { min: 0.2, max: 3, step: 0.05 } },
  { id: 'sync', label: 'Blink Together', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'grassHeight', label: 'Grass Height', type: 'range', options: { min: 0, max: 0.6, step: 0.02 } },
  { id: 'wind', label: 'Wind', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'pointerPull', label: 'Pointer Pull', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
];
