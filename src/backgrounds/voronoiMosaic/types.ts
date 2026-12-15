import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface VoronoiMosaicConfig extends ConfigRecord {
  backgroundColor: string;
  colorA: string;
  colorB: string;
  highlightColor: string;
  cellCount: number;
  speed: number;
  gap: number;
  shimmer: number;
  pointerCell: boolean;
  pointerRadius: number;
}

export const defaultConfig: VoronoiMosaicConfig = {
  backgroundColor: '#0c0d12',
  colorA: '#1d3b53',
  colorB: '#4b2a5c',
  highlightColor: '#f5b971',
  cellCount: 42,
  speed: 0.4,
  gap: 4,
  shimmer: 0.35,
  pointerCell: true,
  pointerRadius: 220,
};

export const voronoiMosaicConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'colorA', label: 'Color A', type: 'color' },
  { id: 'colorB', label: 'Color B', type: 'color' },
  { id: 'highlightColor', label: 'Highlight Color', type: 'color' },
  { id: 'cellCount', label: 'Cell Count', type: 'range', options: { min: 6, max: 140, step: 1 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'gap', label: 'Gap', type: 'range', options: { min: 0, max: 16, step: 0.5 } },
  { id: 'shimmer', label: 'Shimmer', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'pointerCell', label: 'Pointer Cell', type: 'boolean' },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 40, max: 600, step: 10 } },
];
