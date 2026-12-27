import type { BackgroundModule } from '../../types';
import { defaultConfig, snowDriftConfigSchema, type SnowDriftConfig } from './types';

export const snowDriftModule: BackgroundModule<SnowDriftConfig> = {
  id: 'snow-drift',
  name: 'Snow Drift',
  description: 'Soft snow particles drifting down with wind, sway, and optional pointer interaction.',
  category: 'nature',
  interaction: 'hover',
  cost: 'low',
  added: '2026-03-08',
  defaultConfig,
  presets: [
    { name: 'Dusk', config: { backgroundColor: '#241a3a', snowColor: '#fde7f3' } },
    { name: 'Blizzard', config: { backgroundColor: '#1e293b', wind: 120, density: 2.4 } },
    { name: 'Paper', config: { backgroundColor: '#f1f5f9', snowColor: '#94a3b8' } },
  ],
  configSchema: snowDriftConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
