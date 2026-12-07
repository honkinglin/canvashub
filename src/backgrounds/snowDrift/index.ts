import type { BackgroundModule } from '../../types';
import { defaultConfig, snowDriftConfigSchema, type SnowDriftConfig } from './types';
import { render } from './render';

export const snowDriftModule: BackgroundModule<SnowDriftConfig> = {
  id: 'snow-drift',
  name: 'Snow Drift',
  description: 'Soft snow particles drifting down with wind, sway, and optional pointer interaction.',
  category: 'nature',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: snowDriftConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
