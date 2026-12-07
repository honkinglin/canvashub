import type { BackgroundModule } from '../../types';
import { defaultConfig, waveDotsConfigSchema, type WaveDotsConfig } from './types';
import { render } from './render';

export const waveDotsModule: BackgroundModule<WaveDotsConfig> = {
  id: 'wave-dots',
  name: 'Wave Dots',
  description: 'Oscillating dot matrix that expands around cursor proximity and flows like a living wave field.',
  category: 'pixel',
  interaction: 'hover',
  cost: 'high',
  defaultConfig,
  configSchema: waveDotsConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
