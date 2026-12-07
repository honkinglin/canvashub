import type { BackgroundModule } from '../../types';
import { defaultConfig, dotCountdownConfigSchema, type DotCountdownConfig } from './types';
import { render } from './render';

export const dotCountdownModule: BackgroundModule<DotCountdownConfig> = {
  id: 'dot-countdown',
  name: 'Dot Countdown',
  description: 'Color dots scatter, gather into countdown numbers, then break apart in a loop.',
  category: 'text',
  interaction: 'none',
  cost: 'medium',
  defaultConfig,
  configSchema: dotCountdownConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
