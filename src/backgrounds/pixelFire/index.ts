import type { BackgroundModule } from '../../types';
import { defaultConfig, pixelFireConfigSchema, type PixelFireConfig } from './types';

export const pixelFireModule: BackgroundModule<PixelFireConfig> = {
  id: 'pixel-fire',
  name: 'Pixel Fire',
  description: 'Retro game flames climb from the bottom edge in chunky pixels and throw off sparks; the pointer sets fire to whatever it touches.',
  category: 'pixel',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-22',
  defaultConfig,
  presets: [
    { name: 'Gas Flame', config: { backgroundColor: '#05070f', edgeColor: '#1b2f8f', midColor: '#2f8cff', coreColor: '#d9f6ff', flameHeight: 0.45, sparks: 0 } },
    { name: 'Toxic', config: { backgroundColor: '#060b06', edgeColor: '#14532d', midColor: '#65d30f', coreColor: '#f4ffb0' } },
    { name: 'Ember', config: { edgeColor: '#5c1512', midColor: '#c2410c', coreColor: '#ffb14a', pixelSize: 6, flameHeight: 0.25, speed: 0.6, sparks: 60 } },
  ],
  configSchema: pixelFireConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
