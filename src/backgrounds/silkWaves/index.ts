import type { BackgroundModule } from '../../types';
import { defaultConfig, silkWavesConfigSchema, type SilkWavesConfig } from './types';

export const silkWavesModule: BackgroundModule<SilkWavesConfig> = {
  id: 'silk-waves',
  name: 'Silk Waves',
  description: 'Translucent ribbons of gradient color ripple across the screen like layers of silk, each with a fine sheen on its edge.',
  category: 'gradient',
  interaction: 'none',
  cost: 'low',
  added: '2026-12-16',
  defaultConfig,
  presets: [
    { name: 'Dawn', config: { backgroundColor: '#fff6ee', colorA: '#fb923c', colorB: '#f43f5e', colorC: '#facc15', opacity: 0.6, sheen: 0.3 } },
    { name: 'Deep Sea', config: { backgroundColor: '#020617', colorA: '#0ea5e9', colorB: '#1e3a8a', colorC: '#14b8a6', layers: 8, amplitude: 0.35 } },
    { name: 'Mint Cream', config: { backgroundColor: '#f0fdf4', colorA: '#4ade80', colorB: '#2dd4bf', colorC: '#7dd3fc', layers: 4, opacity: 0.7, sheen: 0.2 } },
  ],
  configSchema: silkWavesConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
