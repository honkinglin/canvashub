import type { BackgroundModule } from '../../types';
import { defaultConfig, isoBlocksConfigSchema, type IsoBlocksConfig } from './types';

export const isoBlocksModule: BackgroundModule<IsoBlocksConfig> = {
  id: 'iso-blocks',
  name: 'Isometric Blocks',
  description: 'An isometric field of columns rises and falls with a drifting noise terrain; the pointer lifts the blocks around it.',
  category: 'geometry',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-12-15',
  defaultConfig,
  presets: [
    { name: 'Voxel Hills', config: { backgroundColor: '#9fd3e8', lowColor: '#3f7d3a', highColor: '#e8e2c4', heightSteps: 6, tileSize: 36, maxHeight: 110 } },
    { name: 'City Night', config: { backgroundColor: '#07060d', lowColor: '#1b1838', highColor: '#ff5fa2', tileSize: 30, maxHeight: 200, heightSteps: 8, noiseScale: 2.6, sideShade: 0.7 } },
    { name: 'Clay', config: { backgroundColor: '#efe6dc', lowColor: '#c98d6b', highColor: '#f6d2b6', sideShade: 0.4, maxHeight: 100, tileSize: 56, edgeOpacity: 0.7 } },
  ],
  configSchema: isoBlocksConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
