import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface SoftBokehConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  lightCount: number;
  lightSize: number;
  softness: number;
  brightness: number;
  speed: number;
  twinkle: number;
}

export const defaultConfig: SoftBokehConfig = {
  backgroundColor: '#0a0b1a',
  colorA: '#5b6cff',
  colorB: '#b06bff',
  colorC: '#ff9d7a',
  lightCount: 26,
  lightSize: 1,
  softness: 0.35,
  brightness: 0.55,
  speed: 1,
  twinkle: 0.5,
};

export const softBokehConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'colorC', label: 'Color C', type: 'color' },
  { id: 'lightCount', label: 'Light Count', type: 'range', options: { min: 4, max: 80, step: 1 } },
  { id: 'lightSize', label: 'Light Size', type: 'range', options: { min: 0.2, max: 3, step: 0.05 } },
  { id: 'softness', label: 'Softness', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'brightness', label: 'Brightness', type: 'range', options: { min: 0.05, max: 1, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 3, step: 0.05 } },
  { id: 'twinkle', label: 'Twinkle', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
];
