import type { BackgroundModule } from '../../types';
import { defaultConfig, particleConfigSchema, type ParticleConfig } from './types';
import { render } from './render';

export const particleModule: BackgroundModule<ParticleConfig> = {
  id: 'particles',
  name: 'Network Particles',
  description: 'Interactive point-grid network with smooth drifting motion and cursor-aware glow.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: particleConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
