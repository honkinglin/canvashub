import type { BackgroundModule } from '../../types';
import { defaultConfig, rainShowerConfigSchema, type RainShowerConfig } from './types';

export const rainShowerModule: BackgroundModule<RainShowerConfig> = {
  id: 'rain-shower',
  name: 'Rain Shower',
  description: 'High-performance rain simulation with wind interaction, splash droplets, and object pooling.',
  category: 'nature',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-03-06',
  defaultConfig,
  presets: [
    { name: 'Neon City', config: { backgroundColor: '#0d0518', rainColor: '#f472b6' } },
    { name: 'Grey Day', config: { backgroundColor: '#e5e7eb', rainColor: '#64748b' } },
    { name: 'Night Storm', config: { backgroundColor: '#010409', rainColor: '#cbd5e1', wind: 220, spawnRate: 600 } },
  ],
  configSchema: rainShowerConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
