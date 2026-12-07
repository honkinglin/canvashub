import type { BackgroundModule } from '../../types';
import { defaultConfig, ripplePondConfigSchema, type RipplePondConfig } from './types';
import { render } from './render';

export const ripplePondModule: BackgroundModule<RipplePondConfig> = {
  id: 'ripple-pond',
  name: 'Ripple Pond',
  description: 'Raindrops and clicks send rings spreading across dark still water, overlapping as they fade.',
  category: 'nature',
  interaction: 'click',
  cost: 'low',
  defaultConfig,
  configSchema: ripplePondConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
