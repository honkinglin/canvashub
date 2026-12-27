import type { BackgroundModule } from '../../types';
import { defaultConfig, nebulaConfigSchema, type NebulaConfig } from './types';

export const nebulaModule: BackgroundModule<NebulaConfig> = {
  id: 'nebula',
  name: 'Nebula',
  description: 'Slow clouds of cosmic dust with glowing pockets drift over a twinkling star field; the pointer shifts the layers by depth.',
  category: 'space',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-12-16',
  defaultConfig,
  presets: [
    { name: 'Orion', config: { dustColor: '#7a1f3d', glowColor: '#ff9e6d', density: 0.6 } },
    { name: 'Emerald', config: { backgroundColor: '#020806', dustColor: '#0f4c3a', glowColor: '#a7f3d0', density: 0.5, scale: 1.4 } },
    { name: 'Deep Field', config: { dustColor: '#1e2a5a', glowColor: '#c4b5fd', density: 0.3, starCount: 700, twinkle: 0.7 } },
  ],
  configSchema: nebulaConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
