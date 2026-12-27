import type { BackgroundModule } from '../../types';
import { defaultConfig, meteorShowerConfigSchema, type MeteorShowerConfig } from './types';

export const meteorShowerModule: BackgroundModule<MeteorShowerConfig> = {
  id: 'meteor-shower',
  name: 'Meteor Shower',
  description: 'Meteors streak across a quiet night sky and burn out; click or tap to send a burst of them through that spot.',
  category: 'space',
  interaction: 'click',
  cost: 'low',
  added: '2026-12-16',
  defaultConfig,
  presets: [
    { name: 'Perseids', config: { frequency: 3, tailLength: 300, angle: 28 } },
    { name: 'Dusk', config: { backgroundColor: '#140d2a', skyGlowColor: '#c2410c', meteorColor: '#fff1d6', starCount: 120, frequency: 0.8 } },
    { name: 'Rainfall', config: { skyGlowColor: '#0b1324', meteorColor: '#b8d8ff', frequency: 6, speed: 1.6, tailLength: 140, angle: 70 } },
  ],
  configSchema: meteorShowerConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
