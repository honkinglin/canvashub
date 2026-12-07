import type { BackgroundModule } from '../../types';
import { defaultConfig, magicDustConfigSchema, type MagicDustConfig } from './types';
import { render } from './render';

export const magicDustModule: BackgroundModule<MagicDustConfig> = {
  id: 'magic-dust',
  name: 'Magic Dust',
  description: 'Glowing dust blooms follow pointer movement while ambient particles drift softly in the background.',
  category: 'particles',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: magicDustConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
