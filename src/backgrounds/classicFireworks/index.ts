import type { BackgroundModule } from '../../types';
import { defaultConfig, classicFireworksConfigSchema, type ClassicFireworksConfig } from './types';
import { render } from './render';

export const classicFireworksModule: BackgroundModule<ClassicFireworksConfig> = {
  id: 'classic-fireworks',
  name: 'Classic Fireworks',
  description: 'Rockets launch from the ground, burst into particles, and blend with bright additive trails.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  defaultConfig,
  configSchema: classicFireworksConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
