import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface DandelionDriftConfig extends ConfigRecord {
  backgroundColor: string;
  horizonColor: string;
  tuftColor: string;
  seedColor: string;
  seedCount: number;
  seedSize: number;
  speed: number;
  wind: number;
  gust: number;
  sway: number;
}

export const defaultConfig: DandelionDriftConfig = {
  backgroundColor: '#0c1f24',
  horizonColor: '#2f5b55',
  tuftColor: '#f2f7ee',
  seedColor: '#c99a63',
  seedCount: 36,
  seedSize: 1,
  speed: 1,
  wind: 0.5,
  gust: 0.6,
  sway: 0.6,
};

export const dandelionDriftConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Sky Color', type: 'color' },
  { id: 'horizonColor', label: 'Horizon Glow', type: 'color' },
  { id: 'tuftColor', label: 'Tuft Color', type: 'color' },
  { id: 'seedColor', label: 'Seed Color', type: 'color' },
  { id: 'seedCount', label: 'Seed Count', type: 'range', options: { min: 3, max: 150, step: 1 } },
  { id: 'seedSize', label: 'Seed Size', type: 'range', options: { min: 0.3, max: 3, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 3, step: 0.05 } },
  { id: 'wind', label: 'Wind', type: 'range', options: { min: -2, max: 2, step: 0.05 } },
  { id: 'gust', label: 'Pointer Gust', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'sway', label: 'Sway', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
];
