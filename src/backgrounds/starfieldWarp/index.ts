import type { BackgroundModule } from '../../types';
import { defaultConfig, starfieldWarpConfigSchema, type StarfieldWarpConfig } from './types';
import { render } from './render';

export const starfieldWarpModule: BackgroundModule<StarfieldWarpConfig> = {
  id: 'starfield-warp',
  name: 'Starfield Warp',
  description: 'Retro 3D star tunnel with optional warp trails and depth-based perspective motion.',
  category: 'space',
  interaction: 'none',
  cost: 'medium',
  defaultConfig,
  configSchema: starfieldWarpConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
