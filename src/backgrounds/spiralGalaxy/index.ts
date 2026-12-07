import type { BackgroundModule } from '../../types';
import { defaultConfig, spiralGalaxyConfigSchema, type SpiralGalaxyConfig } from './types';
import { render } from './render';

export const spiralGalaxyModule: BackgroundModule<SpiralGalaxyConfig> = {
  id: 'spiral-galaxy',
  name: 'Spiral Galaxy',
  description: 'Thousands of stars wheel around a glowing core in spiral arms; move the pointer to tilt the disk.',
  category: 'space',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: spiralGalaxyConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
