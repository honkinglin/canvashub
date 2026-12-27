import type { BackgroundModule } from '../../types';
import { defaultConfig, waveDotsConfigSchema, type WaveDotsConfig } from './types';

export const waveDotsModule: BackgroundModule<WaveDotsConfig> = {
  id: 'wave-dots',
  name: 'Wave Dots',
  description: 'Oscillating dot matrix that expands around cursor proximity and flows like a living wave field.',
  category: 'pixel',
  interaction: 'hover',
  cost: 'high',
  added: '2026-03-17',
  defaultConfig,
  presets: [
    { name: 'Ink', config: { backgroundColor: '#f5f5f4', dotColor: '#111111' } },
    { name: 'Cyan', config: { backgroundColor: '#020b12', dotColor: '#67e8f9' } },
    { name: 'Ember', config: { backgroundColor: '#0d0503', dotColor: '#ffad7a' } },
  ],
  configSchema: waveDotsConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
