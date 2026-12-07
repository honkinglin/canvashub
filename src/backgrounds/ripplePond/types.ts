import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface RipplePondConfig extends ConfigRecord {
  backgroundColor: string;
  deepColor: string;
  ringColor: string;
  highlightColor: string;
  rainRate: number;
  rippleSpeed: number;
  rippleSize: number;
  rings: number;
  perspective: number;
  lineWidth: number;
  pointerWake: boolean;
}

export const defaultConfig: RipplePondConfig = {
  backgroundColor: '#06202b',
  deepColor: '#020a10',
  ringColor: '#4fa8bb',
  highlightColor: '#e3f8ff',
  rainRate: 1.5,
  rippleSpeed: 1,
  rippleSize: 1,
  rings: 3,
  perspective: 0.45,
  lineWidth: 1.4,
  pointerWake: true,
};

export const ripplePondConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Surface Color', type: 'color' },
  { id: 'deepColor', label: 'Deep Color', type: 'color' },
  { id: 'ringColor', label: 'Ring Color', type: 'color' },
  { id: 'highlightColor', label: 'Highlight Color', type: 'color' },
  { id: 'rainRate', label: 'Raindrops per Second', type: 'range', options: { min: 0, max: 8, step: 0.1 } },
  { id: 'rippleSpeed', label: 'Ripple Speed', type: 'range', options: { min: 0.3, max: 3, step: 0.05 } },
  { id: 'rippleSize', label: 'Ripple Size', type: 'range', options: { min: 0.3, max: 2.5, step: 0.05 } },
  { id: 'rings', label: 'Rings per Ripple', type: 'range', options: { min: 1, max: 6, step: 1 } },
  { id: 'perspective', label: 'Perspective', type: 'range', options: { min: 0.15, max: 1, step: 0.01 } },
  { id: 'lineWidth', label: 'Line Width', type: 'range', options: { min: 0.5, max: 3, step: 0.1 } },
  { id: 'pointerWake', label: 'Pointer Wake', type: 'boolean' },
];
