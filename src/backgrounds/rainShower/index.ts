import type { BackgroundModule } from '../../types';
import { defaultConfig, rainShowerConfigSchema, type RainShowerConfig } from './types';
import { render } from './render';

export const rainShowerModule: BackgroundModule<RainShowerConfig> = {
  id: 'rain-shower',
  name: 'Rain Shower',
  description: 'High-performance rain simulation with wind interaction, splash droplets, and object pooling.',
  category: 'nature',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: rainShowerConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
