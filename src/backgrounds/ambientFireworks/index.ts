import type { BackgroundModule } from '../../types';
import { defaultConfig, ambientFireworksConfigSchema, type AmbientFireworksConfig } from './types';

export const ambientFireworksModule: BackgroundModule<AmbientFireworksConfig> = {
  id: 'ambient-fireworks',
  name: 'Ambient Fireworks',
  description: 'Auto-bursting particle fireworks with trail fade, additive blending, and object pooling.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  added: '2026-03-07',
  defaultConfig,
  presets: [
    { name: 'Ice', config: { backgroundColor: '#010812', colorMode: 'fixed', particleColor: '#a5f3fc' } },
    { name: 'Gold', config: { backgroundColor: '#080502', colorMode: 'fixed', particleColor: '#ffcf70' } },
    { name: 'Rose', config: { backgroundColor: '#0c0208', colorMode: 'fixed', particleColor: '#ff8fb1' } },
  ],
  configSchema: ambientFireworksConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
