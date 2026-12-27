import type { BackgroundModule } from '../../types';
import { defaultConfig, ripplePondConfigSchema, type RipplePondConfig } from './types';

export const ripplePondModule: BackgroundModule<RipplePondConfig> = {
  id: 'ripple-pond',
  name: 'Ripple Pond',
  description: 'Raindrops and clicks send rings spreading across dark still water, overlapping as they fade.',
  category: 'nature',
  interaction: 'click',
  cost: 'low',
  added: '2026-12-07',
  defaultConfig,
  presets: [
    { name: 'Moonlit', config: { backgroundColor: '#0b1026', deepColor: '#03040d', ringColor: '#7c8bd9', highlightColor: '#f5f3ff' } },
    { name: 'Koi Pond', config: { backgroundColor: '#0d2a24', deepColor: '#03100c', ringColor: '#e2a65b', highlightColor: '#fff1d6' } },
    { name: 'Dusk', config: { backgroundColor: '#2a1430', deepColor: '#0c0410', ringColor: '#e47fa6', highlightColor: '#ffe0ec' } },
  ],
  configSchema: ripplePondConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
