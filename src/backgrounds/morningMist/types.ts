import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface MorningMistConfig extends ConfigRecord {
  backgroundColor: string;
  mistColor: string;
  sunColor: string;
  sun: number;
  sunX: number;
  layers: number;
  density: number;
  mistHeight: number;
  scale: number;
  speed: number;
}

export const defaultConfig: MorningMistConfig = {
  backgroundColor: '#141b26',
  mistColor: '#8fa3b8',
  sunColor: '#ffc08a',
  sun: 0.45,
  sunX: 0.72,
  layers: 5,
  density: 0.55,
  mistHeight: 0.75,
  scale: 1,
  speed: 1,
};

export const morningMistConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'mistColor', label: 'Mist Color', type: 'color' },
  { id: 'sunColor', label: 'Sun Color', type: 'color' },
  { id: 'sun', label: 'Sun Strength', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'sunX', label: 'Sun Position', type: 'range', options: { min: 0, max: 1, step: 0.01 } },
  { id: 'layers', label: 'Layers', type: 'range', options: { min: 1, max: 8, step: 1 } },
  { id: 'density', label: 'Density', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'mistHeight', label: 'Mist Height', type: 'range', options: { min: 0.2, max: 1, step: 0.05 } },
  { id: 'scale', label: 'Scale', type: 'range', options: { min: 0.4, max: 3, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 4, step: 0.05 } },
];
