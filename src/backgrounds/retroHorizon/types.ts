import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface RetroHorizonConfig extends ConfigRecord {
  backgroundColor: string;
  skyColor: string;
  gridColor: string;
  sunTopColor: string;
  sunBottomColor: string;
  horizon: number;
  speed: number;
  gridScale: number;
  lineWidth: number;
  glow: number;
  showSun: boolean;
  sunSize: number;
  parallax: number;
}

export const defaultConfig: RetroHorizonConfig = {
  backgroundColor: '#090414',
  skyColor: '#3a0f5c',
  gridColor: '#ff4fb8',
  sunTopColor: '#ffd25e',
  sunBottomColor: '#ff3d7f',
  horizon: 0.56,
  speed: 1,
  gridScale: 70,
  lineWidth: 1.2,
  glow: 10,
  showSun: true,
  sunSize: 0.2,
  parallax: 0.5,
};

export const retroHorizonConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'skyColor', label: 'Sky Color', type: 'color' },
  { id: 'gridColor', label: 'Grid Color', type: 'color' },
  { id: 'sunTopColor', label: 'Sun Top Color', type: 'color' },
  { id: 'sunBottomColor', label: 'Sun Bottom Color', type: 'color' },
  { id: 'horizon', label: 'Horizon Height', type: 'range', options: { min: 0.3, max: 0.8, step: 0.01 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 4, step: 0.05 } },
  { id: 'gridScale', label: 'Grid Scale', type: 'range', options: { min: 24, max: 160, step: 1 } },
  { id: 'lineWidth', label: 'Line Width', type: 'range', options: { min: 0.5, max: 3, step: 0.1 } },
  { id: 'glow', label: 'Glow', type: 'range', options: { min: 0, max: 30, step: 1 } },
  { id: 'sunSize', label: 'Sun Size', type: 'range', options: { min: 0.05, max: 0.4, step: 0.01 } },
  { id: 'parallax', label: 'Parallax', type: 'range', options: { min: 0, max: 1, step: 0.01 } },
  { id: 'showSun', label: 'Show Sun', type: 'boolean' },
];
