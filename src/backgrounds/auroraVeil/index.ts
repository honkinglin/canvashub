import type { BackgroundModule } from '../../types';
import { defaultConfig, auroraVeilConfigSchema, type AuroraVeilConfig } from './types';
import { render } from './render';

export const auroraVeilModule: BackgroundModule<AuroraVeilConfig> = {
  id: 'aurora-veil',
  name: 'Aurora Veil',
  description: 'Northern-lights curtains of thin glowing rays ripple slowly over a twinkling star field.',
  category: 'gradient',
  interaction: 'none',
  cost: 'medium',
  defaultConfig,
  configSchema: auroraVeilConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
