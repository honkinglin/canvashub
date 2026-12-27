import type { ConfigRecord, ConfigSchemaItem } from '../../types';

export interface InkWashConfig extends ConfigRecord {
  backgroundColor: string;
  inkColor: string;
  accentColor: string;
  accentAmount: number;
  dropRate: number;
  dropSize: number;
  speed: number;
  lifespan: number;
  inkStrength: number;
  bleed: number;
  edgeDarkness: number;
  paperGrain: number;
  pointerInk: number;
}

export const defaultConfig: InkWashConfig = {
  backgroundColor: '#eeece6',
  inkColor: '#14181f',
  accentColor: '#b3261e',
  accentAmount: 0.12,
  dropRate: 0.7,
  dropSize: 1,
  speed: 1,
  lifespan: 12,
  inkStrength: 0.95,
  bleed: 0.5,
  edgeDarkness: 0.35,
  paperGrain: 0.5,
  pointerInk: 0.6,
};

export const inkWashConfigSchema: ConfigSchemaItem[] = [
  { id: 'backgroundColor', label: 'Paper Color', type: 'color' },
  { id: 'inkColor', label: 'Ink Color', type: 'color' },
  { id: 'accentColor', label: 'Accent Color', type: 'color' },
  { id: 'accentAmount', label: 'Accent Amount', type: 'range', options: { min: 0, max: 1, step: 0.02 } },
  { id: 'dropRate', label: 'Drops per Second', type: 'range', options: { min: 0, max: 3, step: 0.1 } },
  { id: 'dropSize', label: 'Drop Size', type: 'range', options: { min: 0.3, max: 2, step: 0.05 } },
  { id: 'speed', label: 'Speed', type: 'range', options: { min: 0.2, max: 3, step: 0.05 } },
  { id: 'lifespan', label: 'Lifespan', type: 'range', options: { min: 4, max: 30, step: 1 } },
  { id: 'inkStrength', label: 'Ink Strength', type: 'range', options: { min: 0.1, max: 1, step: 0.05 } },
  { id: 'bleed', label: 'Bleed', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'edgeDarkness', label: 'Edge Darkness', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'paperGrain', label: 'Paper Grain', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
  { id: 'pointerInk', label: 'Pointer Ink', type: 'range', options: { min: 0, max: 1, step: 0.05 } },
];
