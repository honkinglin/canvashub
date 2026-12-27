import type { BackgroundModule } from '../../types';
import { defaultConfig, bubbleBounceConfigSchema, type BubbleBounceConfig } from './types';

export const bubbleBounceModule: BackgroundModule<BubbleBounceConfig> = {
  id: 'bubble-bounce',
  name: 'Bubble Bounce',
  description: 'Outlined blue bubbles bounce across the viewport with clean kinetic motion and configurable glow-trail persistence.',
  category: 'nature',
  interaction: 'none',
  cost: 'low',
  added: '2026-03-23',
  defaultConfig,
  presets: [
    { name: 'Sunset', config: { backgroundColor: '#1a0a0f', colorA: '#7f1d1d', colorB: '#f97316', colorC: '#fb7185', colorD: '#9f1239', colorE: '#fdba74' } },
    { name: 'Mint', config: { backgroundColor: '#f0fdf4', colorA: '#065f46', colorB: '#10b981', colorC: '#34d399', colorD: '#047857', colorE: '#6ee7b7' } },
    { name: 'Mono', config: { backgroundColor: '#0a0a0a', colorA: '#404040', colorB: '#d4d4d4', colorC: '#737373', colorD: '#262626', colorE: '#a3a3a3' } },
  ],
  configSchema: bubbleBounceConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
