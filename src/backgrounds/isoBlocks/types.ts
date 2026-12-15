import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface IsoBlocksConfig extends ConfigRecord {
  backgroundColor: string;
  lowColor: string;
  highColor: string;
  tileSize: number;
  maxHeight: number;
  heightSteps: number;
  noiseScale: number;
  speed: number;
  sideShade: number;
  edgeOpacity: number;
  pointerLift: number;
  pointerRadius: number;
}

export const defaultConfig: IsoBlocksConfig = {
  backgroundColor: '#0e1016',
  lowColor: '#23395b',
  highColor: '#7fd1c7',
  tileSize: 44,
  maxHeight: 90,
  heightSteps: 0,
  noiseScale: 1,
  speed: 0.4,
  sideShade: 0.5,
  edgeOpacity: 0.35,
  pointerLift: 70,
  pointerRadius: 160,
};

export const isoBlocksConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Background Color', type: 'color' },
  { id: 'lowColor', label: 'Low Color', type: 'color' },
  { id: 'highColor', label: 'High Color', type: 'color' },
  { id: 'tileSize', label: 'Tile Size', type: 'range', options: { min: 20, max: 100, step: 1 } },
  { id: 'maxHeight', label: 'Max Height', type: 'range', options: { min: 0, max: 240, step: 2 } },
  { id: 'heightSteps', label: 'Height Steps', type: 'range', options: { min: 0, max: 12, step: 1 } },
  { id: 'noiseScale', label: 'Noise Scale', type: 'range', options: { min: 0.2, max: 4, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0, max: 2, step: 0.05 } },
  { id: 'sideShade', label: 'Side Shade', type: 'range', options: { min: 0.1, max: 0.9, step: 0.05 } },
  { id: 'edgeOpacity', label: 'Edge Opacity', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'pointerLift', label: 'Pointer Lift', type: 'range', options: { min: -120, max: 200, step: 2 } },
  { id: 'pointerRadius', label: 'Pointer Radius', type: 'range', options: { min: 40, max: 500, step: 5 } },
];
