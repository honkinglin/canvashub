import type { BackgroundModule } from '../../types';
import { defaultConfig, voronoiMosaicConfigSchema, type VoronoiMosaicConfig } from './types';

export const voronoiMosaicModule: BackgroundModule<VoronoiMosaicConfig> = {
  id: 'voronoi-mosaic',
  name: 'Voronoi Mosaic',
  description: 'Drifting seed points split the screen into Voronoi cells, set like tiles in grout; the pointer carries a glowing cell of its own.',
  category: 'geometry',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-15',
  defaultConfig,
  presets: [
    { name: 'Stained Glass', config: { backgroundColor: '#14100c', colorA: '#1e4d8c', colorB: '#a3253a', highlightColor: '#ffd166', cellCount: 60, gap: 6, shimmer: 0.6 } },
    { name: 'Porcelain', config: { backgroundColor: '#f4f4f1', colorA: '#dfe7ee', colorB: '#c9d6e3', highlightColor: '#3b6ea8', gap: 3, shimmer: 0.2 } },
    { name: 'Lichen', config: { backgroundColor: '#0b120c', colorA: '#1f3d24', colorB: '#4d6b2b', highlightColor: '#d9f99d', cellCount: 90, gap: 2 } },
  ],
  configSchema: voronoiMosaicConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
