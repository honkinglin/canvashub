import type { BackgroundModule } from '../../types';
import { defaultConfig, pixelFieldConfigSchema, type PixelFieldConfig } from './types';

export const pixelFieldModule: BackgroundModule<PixelFieldConfig> = {
  id: 'pixel-field',
  name: 'Pixel Field',
  description: 'Dense pixel grid that bends away from cursor force, with spring-back motion and optional interlaced rendering.',
  category: 'pixel',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-03-09',
  defaultConfig,
  presets: [
    { name: 'Ember', config: { backgroundColor: '#120603', particleColor: '#ffb37a' } },
    { name: 'Paper', config: { backgroundColor: '#f4f4f5', particleColor: '#18181b' } },
    { name: 'Mint', config: { backgroundColor: '#031110', particleColor: '#99f6e4' } },
  ],
  configSchema: pixelFieldConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
