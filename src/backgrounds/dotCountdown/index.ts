import type { BackgroundModule } from '../../types';
import { defaultConfig, dotCountdownConfigSchema, type DotCountdownConfig } from './types';

export const dotCountdownModule: BackgroundModule<DotCountdownConfig> = {
  id: 'dot-countdown',
  name: 'Dot Countdown',
  description: 'Color dots scatter, gather into countdown numbers, then break apart in a loop.',
  category: 'text',
  interaction: 'none',
  cost: 'medium',
  added: '2026-03-06',
  defaultConfig,
  presets: [
    { name: 'Midnight', config: { backgroundColor: '#0b1020', colorA: '#818cf8', colorB: '#c4b5fd', colorC: '#f0abfc', colorD: '#e0e7ff' } },
    { name: 'Paper', config: { backgroundColor: '#f5f5f4', colorA: '#0f172a', colorB: '#334155', colorC: '#e11d48', colorD: '#475569' } },
    { name: 'Citrus', config: { backgroundColor: '#1a1405', colorA: '#facc15', colorB: '#fb923c', colorC: '#fef08a', colorD: '#a3e635' } },
  ],
  configSchema: dotCountdownConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
