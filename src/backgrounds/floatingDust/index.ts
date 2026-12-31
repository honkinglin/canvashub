import type { BackgroundModule } from '../../types';
import { defaultConfig, floatingDustConfigSchema, type FloatingDustConfig } from './types';

export const floatingDustModule: BackgroundModule<FloatingDustConfig> = {
  id: 'floating-dust',
  name: 'Floating Dust',
  description: 'Dust drifts through a shaft of sunlight, glinting as it turns; motes near the lens blur into soft spots. Made to sit behind text.',
  category: 'particles',
  interaction: 'none',
  cost: 'low',
  added: '2026-12-30',
  defaultConfig,
  presets: [
    { name: 'Reading Room', config: { backgroundColor: '#f4efe6', lightColor: '#ffffff', dustColor: '#8f6a34', beam: 0.9, dustCount: 190, dustSize: 1.1 } },
    { name: 'Moonlit', config: { backgroundColor: '#070b16', lightColor: '#5f7fc4', dustColor: '#dbe7ff', beam: 0.4, beamAngle: -28 } },
    { name: 'Clean Slate', config: { backgroundColor: '#eef1f5', lightColor: '#ffffff', dustColor: '#4d6690', beam: 1, dustCount: 170 } },
    { name: 'Projector', config: { backgroundColor: '#050505', lightColor: '#c9c9c9', dustColor: '#ffffff', beam: 0.32, beamAngle: 48, beamWidth: 0.7, dustCount: 320 } },
  ],
  configSchema: floatingDustConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
