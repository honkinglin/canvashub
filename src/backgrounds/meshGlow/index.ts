import type { BackgroundModule } from '../../types';
import { defaultConfig, meshGlowConfigSchema, type MeshGlowConfig } from './types';

export const meshGlowModule: BackgroundModule<MeshGlowConfig> = {
  id: 'mesh-glow',
  name: 'Mesh Glow',
  description: 'Large soft color blobs drift and blend like a living mesh gradient, gently following the pointer. Made to sit behind text.',
  category: 'gradient',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-12-06',
  defaultConfig,
  presets: [
    { name: 'Daylight', config: { backgroundColor: '#f6f5f1', colorA: '#ff8a65', colorB: '#7c9cff', colorC: '#5eead4', colorD: '#fcd34d' } },
    { name: 'Lagoon', config: { backgroundColor: '#021418', colorA: '#0f766e', colorB: '#0369a1', colorC: '#0e7490', colorD: '#4338ca' } },
    { name: 'Sunset', config: { backgroundColor: '#1a0710', colorA: '#be123c', colorB: '#c2410c', colorC: '#a16207', colorD: '#701a75' } },
  ],
  configSchema: meshGlowConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
