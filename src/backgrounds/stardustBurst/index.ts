import type { BackgroundModule } from '../../types';
import { defaultConfig, stardustBurstConfigSchema, type StardustBurstConfig } from './types';
import { render } from './render';

export const stardustBurstModule: BackgroundModule<StardustBurstConfig> = {
  id: 'stardust-burst',
  name: 'Stardust Burst',
  description: 'Click or tap to trigger soft cosmic particle explosions with configurable glow and drift.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  defaultConfig,
  configSchema: stardustBurstConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
