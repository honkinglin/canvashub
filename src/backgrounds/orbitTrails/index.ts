import type { BackgroundModule } from '../../types';
import { defaultConfig, orbitTrailsConfigSchema, type OrbitTrailsConfig } from './types';

export const orbitTrailsModule: BackgroundModule<OrbitTrailsConfig> = {
  id: 'orbit-trails',
  name: 'Orbit Trails',
  description: 'Mouse-following orbit particles with responsive radius boost and smooth motion trails.',
  category: 'particles',
  interaction: 'hover',
  cost: 'low',
  added: '2026-03-06',
  defaultConfig,
  presets: [
    { name: 'Wide Orbit', config: { backgroundColor: '#00040a', orbitRadius: 140 } },
    { name: 'Comet', config: { backgroundColor: '#05020a', trailAlpha: 0.02 } },
    { name: 'Swarm', config: { backgroundColor: '#020604', particleCount: 60, sizeMax: 4 } },
  ],
  configSchema: orbitTrailsConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
