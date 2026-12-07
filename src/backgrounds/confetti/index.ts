import type { BackgroundModule } from '../../types';
import { defaultConfig, confettiConfigSchema, type ConfettiConfig } from './types';
import { render } from './render';

export const confettiModule: BackgroundModule<ConfettiConfig> = {
  id: 'confetti',
  name: 'Confetti Drift',
  description: 'Colorful floating particles with gentle wind and mouse-driven horizontal flow.',
  category: 'particles',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: confettiConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
