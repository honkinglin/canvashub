import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface MeshGlowConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
  blobCount: number;
  blobSize: number;
  intensity: number;
  speed: number;
  pointerPull: number;
  grain: number;
}

export const defaultConfig: MeshGlowConfig = {
  backgroundColor: '#07081a',
  colorA: '#5b5bf7',
  colorB: '#e040a0',
  colorC: '#14b8c4',
  colorD: '#f59e42',
  blobCount: 5,
  blobSize: 0.55,
  intensity: 0.55,
  speed: 0.6,
  pointerPull: 0.35,
  grain: 0.05,
};

export const meshGlowConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'colorC', label: 'Color C', type: 'color' },
  { id: 'colorD', label: 'Color D', type: 'color' },
  { id: 'blobCount', label: 'Blob Count', type: 'range', options: { min: 2, max: 9, step: 1 } },
  { id: 'blobSize', label: 'Blob Size', type: 'range', options: { min: 0.2, max: 1, step: 0.01 } },
  { id: 'intensity', label: 'Intensity', type: 'range', options: { min: 0.1, max: 1, step: 0.01 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 3, step: 0.05 } },
  { id: 'pointerPull', label: 'Pointer Pull', type: 'range', options: { min: 0, max: 1, step: 0.01 } },
  { id: 'grain', label: 'Grain', type: 'range', options: { min: 0, max: 0.2, step: 0.005 } },
];
