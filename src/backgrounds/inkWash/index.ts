import type { BackgroundModule } from '../../types';
import { defaultConfig, inkWashConfigSchema, type InkWashConfig } from './types';

export const inkWashModule: BackgroundModule<InkWashConfig> = {
  id: 'ink-wash',
  name: 'Ink Wash',
  description: 'Drops of ink soak into wet paper, feather along its fibers and slowly dry away; the pointer paints like a brush, and a click lets a large drop fall.',
  category: 'nature',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-27',
  defaultConfig,
  presets: [
    { name: 'Vermilion', config: { accentAmount: 0.6, inkStrength: 0.85, dropSize: 0.85 } },
    { name: 'Indigo', config: { backgroundColor: '#f4f6f8', inkColor: '#1c3f7c', accentColor: '#2a8c9a', accentAmount: 0.4, bleed: 0.75 } },
    { name: 'Night Ink', config: { backgroundColor: '#0c0f14', inkColor: '#c9d4e2', accentColor: '#d9a441', accentAmount: 0.2, inkStrength: 0.8, edgeDarkness: 0.75, paperGrain: 0.3 } },
    { name: 'Watercolor', config: { backgroundColor: '#ffffff', inkColor: '#e0567a', accentColor: '#3b9fd6', accentAmount: 0.5, inkStrength: 0.7, dropSize: 1.3, dropRate: 1, edgeDarkness: 0.6 } },
  ],
  configSchema: inkWashConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
