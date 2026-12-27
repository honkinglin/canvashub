import type { BackgroundModule } from '../../types';
import { defaultConfig, stardustBurstConfigSchema, type StardustBurstConfig } from './types';

export const stardustBurstModule: BackgroundModule<StardustBurstConfig> = {
  id: 'stardust-burst',
  name: 'Stardust Burst',
  description: 'Click or tap to trigger soft cosmic particle explosions with configurable glow and drift.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  added: '2026-03-04',
  defaultConfig,
  presets: [
    { name: 'Ice', config: { backgroundColor: '#030a14', colorA: '#0c4a6e', colorB: '#0ea5e9', colorC: '#7dd3fc', colorD: '#f0f9ff' } },
    { name: 'Rose Gold', config: { backgroundColor: '#12060a', colorA: '#4a1d2c', colorB: '#be185d', colorC: '#f9a8d4', colorD: '#fff1f2' } },
    { name: 'Forest', config: { backgroundColor: '#040a06', colorA: '#14532d', colorB: '#16a34a', colorC: '#bef264', colorD: '#fefce8' } },
  ],
  configSchema: stardustBurstConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
