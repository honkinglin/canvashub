import type { BackgroundModule } from '../../types';
import { defaultConfig, bubbleDriftConfigSchema, type BubbleDriftConfig } from './types';

export const bubbleDriftModule: BackgroundModule<BubbleDriftConfig> = {
  id: 'bubble-drift',
  name: 'Bubble Drift',
  description: 'Soft glowing bubbles rise upward and gently repel from cursor movement for a calm ocean-like atmosphere.',
  category: 'nature',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-03-18',
  defaultConfig,
  presets: [
    { name: 'Lagoon', config: { backgroundColor: '#01120f', colorCore: '#ffffff', colorMid: '#99f6e4', colorEdge: '#0f766e' } },
    { name: 'Rose', config: { backgroundColor: '#12040a', colorCore: '#fff1f2', colorMid: '#fda4af', colorEdge: '#9f1239' } },
    { name: 'Gold', config: { backgroundColor: '#0a0702', colorCore: '#fffbeb', colorMid: '#fcd34d', colorEdge: '#b45309' } },
  ],
  configSchema: bubbleDriftConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
