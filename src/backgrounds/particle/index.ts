import type { BackgroundModule } from '../../types';
import { defaultConfig, particleConfigSchema, type ParticleConfig } from './types';

export const particleModule: BackgroundModule<ParticleConfig> = {
  id: 'particles',
  name: 'Network Particles',
  description: 'Interactive point-grid network with smooth drifting motion and cursor-aware glow.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  added: '2026-03-03',
  defaultConfig,
  presets: [
    { name: 'Rose', config: { backgroundColor: '#12040a', lineColor: '#fda4af', nodeColor: '#fb7185' } },
    { name: 'Daylight', config: { backgroundColor: '#f8fafc', lineColor: '#334155', nodeColor: '#0f172a', idleLineAlpha: 0.03, idleNodeAlpha: 0.12 } },
    { name: 'Lime', config: { backgroundColor: '#050805', lineColor: '#bef264', nodeColor: '#d9f99d' } },
  ],
  configSchema: particleConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
