import type { BackgroundModule } from '../../types';
import { defaultConfig, morningMistConfigSchema, type MorningMistConfig } from './types';

export const morningMistModule: BackgroundModule<MorningMistConfig> = {
  id: 'morning-mist',
  name: 'Morning Mist',
  description: 'Thin veils of mist slide past each other in front of a low sun, gathering and clearing as they go. Made to sit behind text.',
  category: 'gradient',
  interaction: 'none',
  cost: 'low',
  added: '2026-12-30',
  defaultConfig,
  presets: [
    { name: 'First Light', config: { backgroundColor: '#f3f1ec', mistColor: '#ffffff', sunColor: '#ffcf9f', sun: 0.75, density: 0.9 } },
    { name: 'Blue Hour', config: { backgroundColor: '#0b1430', mistColor: '#6f8fd6', sunColor: '#f2b8a0', sun: 0.35, sunX: 0.24, density: 0.5 } },
    { name: 'Sea Fog', config: { backgroundColor: '#dfe9ec', mistColor: '#fbfdfd', sunColor: '#a9cdd6', sun: 0.7, sunX: 0.3, density: 0.95, scale: 1.4 } },
    { name: 'Pine Forest', config: { backgroundColor: '#07130f', mistColor: '#7fa694', sunColor: '#d9e6a8', sun: 0.3, density: 0.5, layers: 6 } },
  ],
  configSchema: morningMistConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
