import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface FlowFieldConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  particleCount: number;
  speed: number;
  noiseScale: number;
  turbulence: number;
  trail: number;
  lineWidth: number;
  lineOpacity: number;
  swirl: number;
  pointerRadius: number;
}

export const defaultConfig: FlowFieldConfig = {
  backgroundColor: '#07090f',
  colorA: '#5eead4',
  colorB: '#a78bfa',
  particleCount: 900,
  speed: 1,
  noiseScale: 1,
  turbulence: 1,
  trail: 0.05,
  lineWidth: 1,
  lineOpacity: 0.7,
  swirl: 0.8,
  pointerRadius: 160,
};

export const flowFieldConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'particleCount', label: 'Particle Count', type: 'range', options: { min: 100, max: 3000, step: 50 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0.2, max: 3, step: 0.05 } },
  { id: 'noiseScale', label: 'Noise Scale', type: 'range', options: { min: 0.3, max: 3, step: 0.05 } },
  { id: 'turbulence', label: 'Turbulence', type: 'range', options: { min: 0.2, max: 3, step: 0.05 } },
  { id: 'trail', label: 'Trail Fade', type: 'range', options: { min: 0.01, max: 0.3, step: 0.01 } },
  { id: 'lineWidth', label: 'Line Width', type: 'range', options: { min: 0.5, max: 3, step: 0.1 } },
  { id: 'lineOpacity', label: 'Line Opacity', type: 'range', options: { min: 0.1, max: 1, step: 0.05 } },
  { id: 'swirl', label: 'Pointer Swirl', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 40, max: 400, step: 10 } },
];
