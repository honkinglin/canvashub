import type { BackgroundModule } from '../../types';
import { defaultConfig, bubbleDriftConfigSchema, type BubbleDriftConfig } from './types';
import { render } from './render';

export const bubbleDriftModule: BackgroundModule<BubbleDriftConfig> = {
  id: 'bubble-drift',
  name: 'Bubble Drift',
  description: 'Soft glowing bubbles rise upward and gently repel from cursor movement for a calm ocean-like atmosphere.',
  category: 'nature',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: bubbleDriftConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
