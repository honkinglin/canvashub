import type { BackgroundModule } from '../../types';
import { defaultConfig, fireworksBurstConfigSchema, type FireworksBurstConfig } from './types';

export const fireworksBurstModule: BackgroundModule<FireworksBurstConfig> = {
  id: 'fireworks-burst',
  name: 'Fireworks Burst',
  description: 'Tap or click to emit colorful burst particles with an expanding shockwave ring.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  added: '2026-03-04',
  defaultConfig,
  presets: [
    { name: 'Gold', config: { backgroundColor: '#0a0603', colorA: '#fbbf24', colorB: '#f59e0b', colorC: '#fde68a', colorD: '#ffffff' } },
    { name: 'Pastel', config: { backgroundColor: '#fafaf9', colorA: '#f472b6', colorB: '#60a5fa', colorC: '#34d399', colorD: '#fbbf24' } },
    { name: 'Ocean', config: { backgroundColor: '#020c1b', colorA: '#22d3ee', colorB: '#3b82f6', colorC: '#a5f3fc', colorD: '#818cf8' } },
  ],
  configSchema: fireworksBurstConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
