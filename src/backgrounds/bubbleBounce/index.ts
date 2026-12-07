import type { BackgroundModule } from '../../types';
import { defaultConfig, bubbleBounceConfigSchema, type BubbleBounceConfig } from './types';
import { render } from './render';

export const bubbleBounceModule: BackgroundModule<BubbleBounceConfig> = {
  id: 'bubble-bounce',
  name: 'Bubble Bounce',
  description: 'Outlined blue bubbles bounce across the viewport with clean kinetic motion and configurable glow-trail persistence.',
  category: 'nature',
  interaction: 'none',
  cost: 'low',
  defaultConfig,
  configSchema: bubbleBounceConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
