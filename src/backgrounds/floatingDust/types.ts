import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface FloatingDustConfig extends ConfigRecord {
  backgroundColor: string;
  lightColor: string;
  dustColor: string;
  dustCount: number;
  dustSize: number;
  speed: number;
  sparkle: number;
  depthBlur: number;
  beam: number;
  beamAngle: number;
  beamWidth: number;
}

export const defaultConfig: FloatingDustConfig = {
  backgroundColor: '#17110c',
  lightColor: '#e8a04c',
  dustColor: '#ffe6bd',
  dustCount: 240,
  dustSize: 1,
  speed: 1,
  sparkle: 0.6,
  depthBlur: 0.7,
  beam: 0.38,
  beamAngle: 32,
  beamWidth: 1,
};

export const floatingDustConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'lightColor', label: 'Light Color', type: 'color' },
  { id: 'dustColor', label: 'Dust Color', type: 'color' },
  { id: 'dustCount', label: 'Dust Count', type: 'range', options: { min: 10, max: 600, step: 10 } },
  { id: 'dustSize', label: 'Dust Size', type: 'range', options: { min: 0.3, max: 4, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 3, step: 0.05 } },
  { id: 'sparkle', label: 'Sparkle', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'depthBlur', label: 'Depth Blur', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'beam', label: 'Beam Strength', type: 'range', options: { min: 0, max: 1, step: 0.02 } },
  { id: 'beamAngle', label: 'Beam Angle', type: 'range', options: { min: -70, max: 70, step: 1 } },
  { id: 'beamWidth', label: 'Beam Width', type: 'range', options: { min: 0.3, max: 3, step: 0.05 } },
];
