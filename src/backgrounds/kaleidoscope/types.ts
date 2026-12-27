import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface KaleidoscopeConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
  lineColor: string;
  mirrors: number;
  shapeCount: number;
  shapeSize: number;
  speed: number;
  rotation: number;
  opacity: number;
  lineWidth: number;
  pointerTurn: number;
}

export const defaultConfig: KaleidoscopeConfig = {
  backgroundColor: '#0b1026',
  colorA: '#ff5470',
  colorB: '#ffb238',
  colorC: '#1fc8b4',
  colorD: '#3a4fd0',
  lineColor: '#ffe9c7',
  mirrors: 6,
  shapeCount: 22,
  shapeSize: 1,
  speed: 1,
  rotation: 0.3,
  opacity: 0.7,
  lineWidth: 1,
  pointerTurn: 0.6,
};

export const kaleidoscopeConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'colorC', label: 'Color C', type: 'color' },
  { id: 'colorD', label: 'Color D', type: 'color' },
  { id: 'lineColor', label: 'Line Color', type: 'color' },
  { id: 'mirrors', label: 'Mirrors', type: 'range', options: { min: 3, max: 12, step: 1 } },
  { id: 'shapeCount', label: 'Shape Count', type: 'range', options: { min: 4, max: 60, step: 1 } },
  { id: 'shapeSize', label: 'Shape Size', type: 'range', options: { min: 0.3, max: 2.5, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0.1, max: 3, step: 0.05 } },
  { id: 'rotation', label: 'Rotation', type: 'range', options: { min: -2, max: 2, step: 0.05 } },
  { id: 'opacity', label: 'Shape Opacity', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'lineWidth', label: 'Line Width', type: 'range', options: { min: 0, max: 5, step: 0.1 } },
  { id: 'pointerTurn', label: 'Pointer Turn', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
];
