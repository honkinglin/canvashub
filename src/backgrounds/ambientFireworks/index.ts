import type { BackgroundModule } from '../../types';
import { defaultConfig, ambientFireworksConfigSchema, type AmbientFireworksConfig } from './types';
import { render } from './render';

export const ambientFireworksModule: BackgroundModule<AmbientFireworksConfig> = {
  id: 'ambient-fireworks',
  name: 'Ambient Fireworks',
  description: 'Auto-bursting particle fireworks with trail fade, additive blending, and object pooling.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  defaultConfig,
  configSchema: ambientFireworksConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
