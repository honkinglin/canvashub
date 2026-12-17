import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface MeteorShowerConfig extends ConfigRecord {
  backgroundColor: string;
  skyGlowColor: string;
  meteorColor: string;
  starColor: string;
  frequency: number;
  speed: number;
  tailLength: number;
  angle: number;
  starCount: number;
  twinkle: number;
  clickBurst: number;
}

export const defaultConfig: MeteorShowerConfig = {
  backgroundColor: '#04060f',
  skyGlowColor: '#1b2550',
  meteorColor: '#dff3ff',
  starColor: '#ffffff',
  frequency: 1.2,
  speed: 1,
  tailLength: 220,
  angle: 35,
  starCount: 260,
  twinkle: 0.5,
  clickBurst: 6,
};

export const meteorShowerConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'skyGlowColor', label: 'Horizon Glow', type: 'color' },
  { id: 'meteorColor', label: 'Meteor Color', type: 'color' },
  { id: 'starColor', label: 'Star Color', type: 'color' },
  { id: 'frequency', label: 'Meteors per Second', type: 'range', options: { min: 0, max: 8, step: 0.1 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0.2, max: 3, step: 0.05 } },
  { id: 'tailLength', label: 'Tail Length', type: 'range', options: { min: 40, max: 600, step: 10 } },
  { id: 'angle', label: 'Angle', type: 'range', options: { min: 5, max: 85, step: 1 } },
  { id: 'starCount', label: 'Star Count', type: 'range', options: { min: 0, max: 1000, step: 10 } },
  { id: 'twinkle', label: 'Twinkle', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'clickBurst', label: 'Click Burst', type: 'range', options: { min: 1, max: 20, step: 1 } },
];
