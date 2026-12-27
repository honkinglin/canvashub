import type { BackgroundModule } from '../../types';
import { defaultConfig, auroraVeilConfigSchema, type AuroraVeilConfig } from './types';

export const auroraVeilModule: BackgroundModule<AuroraVeilConfig> = {
  id: 'aurora-veil',
  name: 'Aurora Veil',
  description: 'Northern-lights curtains of thin glowing rays ripple slowly over a twinkling star field.',
  category: 'gradient',
  interaction: 'none',
  cost: 'medium',
  added: '2026-12-07',
  defaultConfig,
  presets: [
    { name: 'Solar Flare', config: { backgroundColor: '#0d0510', colorA: '#ff6b4a', colorB: '#ffb84d', colorC: '#ff4fa3' } },
    { name: 'Arctic', config: { backgroundColor: '#02060c', colorA: '#a5f3fc', colorB: '#e0f2fe', colorC: '#60a5fa', intensity: 0.65 } },
    { name: 'Violet Night', config: { backgroundColor: '#07030f', colorA: '#a78bfa', colorB: '#f472b6', colorC: '#6366f1' } },
  ],
  configSchema: auroraVeilConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
