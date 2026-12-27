import type { BackgroundModule } from '../../types';
import { defaultConfig, starfieldWarpConfigSchema, type StarfieldWarpConfig } from './types';

export const starfieldWarpModule: BackgroundModule<StarfieldWarpConfig> = {
  id: 'starfield-warp',
  name: 'Starfield Warp',
  description: 'Retro 3D star tunnel with optional warp trails and depth-based perspective motion.',
  category: 'space',
  interaction: 'none',
  cost: 'medium',
  added: '2026-03-05',
  defaultConfig,
  presets: [
    { name: 'Hyperspace', config: { backgroundColor: '#00010a', starColor: '#c7d2fe', warpEnabled: true } },
    { name: 'Ember', config: { backgroundColor: '#0a0300', starColor: '#ffcf99' } },
    { name: 'Cyan Drift', config: { backgroundColor: '#00100f', starColor: '#99f6e4', baseSpeed: 0.5 } },
  ],
  configSchema: starfieldWarpConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
