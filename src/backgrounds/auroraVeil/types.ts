import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface AuroraVeilConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  ribbons: number;
  curtainHeight: number;
  waviness: number;
  speed: number;
  intensity: number;
  starCount: number;
}

export const defaultConfig: AuroraVeilConfig = {
  backgroundColor: '#030711',
  colorA: '#3dffa8',
  colorB: '#38bdf8',
  colorC: '#c084fc',
  ribbons: 3,
  curtainHeight: 0.42,
  waviness: 1,
  speed: 0.5,
  intensity: 0.75,
  starCount: 140,
};

export const auroraVeilConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'colorC', label: 'Top Color', type: 'color' },
  { id: 'ribbons', label: 'Ribbons', type: 'range', options: { min: 1, max: 5, step: 1 } },
  { id: 'curtainHeight', label: 'Curtain Height', type: 'range', options: { min: 0.15, max: 0.8, step: 0.01 } },
  { id: 'waviness', label: 'Waviness', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'intensity', label: 'Intensity', type: 'range', options: { min: 0.1, max: 1, step: 0.05 } },
  { id: 'starCount', label: 'Star Count', type: 'range', options: { min: 0, max: 400, step: 10 } },
];
