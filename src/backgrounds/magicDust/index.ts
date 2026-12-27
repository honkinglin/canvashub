import type { BackgroundModule } from '../../types';
import { defaultConfig, magicDustConfigSchema, type MagicDustConfig } from './types';

export const magicDustModule: BackgroundModule<MagicDustConfig> = {
  id: 'magic-dust',
  name: 'Magic Dust',
  description: 'Glowing dust blooms follow pointer movement while ambient particles drift softly in the background.',
  category: 'particles',
  interaction: 'hover',
  cost: 'low',
  added: '2026-03-06',
  defaultConfig,
  presets: [
    { name: 'Ember', config: { backgroundColor: '#120804', colorA: '#ffd29a', colorB: '#ff6b3d', colorC: '#ffb347' } },
    { name: 'Fairy', config: { backgroundColor: '#100a1c', colorA: '#fbcfe8', colorB: '#c084fc', colorC: '#f9a8d4' } },
    { name: 'Frost', config: { backgroundColor: '#04101a', colorA: '#e0f2fe', colorB: '#7dd3fc', colorC: '#a5f3fc' } },
  ],
  configSchema: magicDustConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
