import type { BackgroundModule } from '../../types';
import { defaultConfig, fireworksBurstConfigSchema, type FireworksBurstConfig } from './types';
import { render } from './render';

export const fireworksBurstModule: BackgroundModule<FireworksBurstConfig> = {
  id: 'fireworks-burst',
  name: 'Fireworks Burst',
  description: 'Tap or click to emit colorful burst particles with an expanding shockwave ring.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  defaultConfig,
  configSchema: fireworksBurstConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
