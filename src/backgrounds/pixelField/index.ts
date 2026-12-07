import type { BackgroundModule } from '../../types';
import { defaultConfig, pixelFieldConfigSchema, type PixelFieldConfig } from './types';
import { render } from './render';

export const pixelFieldModule: BackgroundModule<PixelFieldConfig> = {
  id: 'pixel-field',
  name: 'Pixel Field',
  description: 'Dense pixel grid that bends away from cursor force, with spring-back motion and optional interlaced rendering.',
  category: 'pixel',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: pixelFieldConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
