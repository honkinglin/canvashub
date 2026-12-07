import type { BackgroundModule } from '../../types';
import { defaultConfig, pixelGridTrailConfigSchema, type PixelGridTrailConfig } from './types';
import { render } from './render';

export const pixelGridTrailModule: BackgroundModule<PixelGridTrailConfig> = {
  id: 'pixel-grid-trail',
  name: 'Pixel Grid Trail',
  description: 'Dark pixel grid lit by colorful mouse trails that fade and spread across nearby cells.',
  category: 'pixel',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: pixelGridTrailConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
