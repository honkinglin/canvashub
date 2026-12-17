import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface NebulaConfig extends ConfigRecord {
  backgroundColor: string;
  dustColor: string;
  glowColor: string;
  starColor: string;
  density: number;
  scale: number;
  speed: number;
  starCount: number;
  twinkle: number;
  parallax: number;
}

export const defaultConfig: NebulaConfig = {
  backgroundColor: '#05060d',
  dustColor: '#5b2a86',
  glowColor: '#3fb5c9',
  starColor: '#f4f1ff',
  density: 0.45,
  scale: 1,
  speed: 0.3,
  starCount: 320,
  twinkle: 0.5,
  parallax: 24,
};

export const nebulaConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'dustColor', label: 'Dust Color', type: 'color' },
  { id: 'glowColor', label: 'Glow Color', type: 'color' },
  { id: 'starColor', label: 'Star Color', type: 'color' },
  { id: 'density', label: 'Density', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'scale', label: 'Scale', type: 'range', options: { min: 0.3, max: 3, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'starCount', label: 'Star Count', type: 'range', options: { min: 0, max: 1000, step: 10 } },
  { id: 'twinkle', label: 'Twinkle', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'parallax', label: 'Parallax', type: 'range', options: { min: 0, max: 80, step: 1 } },
];
