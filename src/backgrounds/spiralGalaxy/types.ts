import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface SpiralGalaxyConfig extends ConfigRecord {
  backgroundColor: string;
  coreColor: string;
  armColor: string;
  accentColor: string;
  starCount: number;
  arms: number;
  twist: number;
  spread: number;
  size: number;
  tilt: number;
  speed: number;
  pointerTilt: number;
}

export const defaultConfig: SpiralGalaxyConfig = {
  backgroundColor: '#03040a',
  coreColor: '#ffe6b8',
  armColor: '#8ec5ff',
  accentColor: '#ff8fc8',
  starCount: 3200,
  arms: 2,
  twist: 3.2,
  spread: 0.7,
  size: 0.46,
  tilt: 0.55,
  speed: 1,
  pointerTilt: 0.5,
};

export const spiralGalaxyConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'coreColor', label: 'Core Color', type: 'color' },
  { id: 'armColor', label: 'Arm Color', type: 'color' },
  { id: 'accentColor', label: 'Accent Color', type: 'color' },
  { id: 'starCount', label: 'Star Count', type: 'range', options: { min: 500, max: 6000, step: 100 } },
  { id: 'arms', label: 'Arms', type: 'range', options: { min: 1, max: 6, step: 1 } },
  { id: 'twist', label: 'Twist', type: 'range', options: { min: 0, max: 8, step: 0.1 } },
  { id: 'spread', label: 'Arm Spread', type: 'range', options: { min: 0.1, max: 1.2, step: 0.05 } },
  { id: 'size', label: 'Galaxy Size', type: 'range', options: { min: 0.2, max: 0.8, step: 0.01 } },
  { id: 'tilt', label: 'Tilt', type: 'range', options: { min: 0, max: 0.9, step: 0.01 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 3, step: 0.05 } },
  { id: 'pointerTilt', label: 'Pointer Tilt', type: 'range', options: { min: 0, max: 1, step: 0.01 } },
];
