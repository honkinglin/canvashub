import type { BackgroundModule } from '../../types';
import { defaultConfig, orbitTrailsConfigSchema, type OrbitTrailsConfig } from './types';
import { render } from './render';

export const orbitTrailsModule: BackgroundModule<OrbitTrailsConfig> = {
  id: 'orbit-trails',
  name: 'Orbit Trails',
  description: 'Mouse-following orbit particles with responsive radius boost and smooth motion trails.',
  category: 'particles',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: orbitTrailsConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
