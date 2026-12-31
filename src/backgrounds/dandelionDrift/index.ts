import type { BackgroundModule } from '../../types';
import { defaultConfig, dandelionDriftConfigSchema, type DandelionDriftConfig } from './types';

export const dandelionDriftModule: BackgroundModule<DandelionDriftConfig> = {
  id: 'dandelion-drift',
  name: 'Dandelion Drift',
  description: 'Dandelion seeds sail by on a light wind, each hanging from its tuft of fine hairs; move the pointer to stir up a gust.',
  category: 'particles',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-30',
  defaultConfig,
  presets: [
    { name: 'Spring Morning', config: { backgroundColor: '#eaf3f8', horizonColor: '#fbf6e9', tuftColor: '#7f97a8', seedColor: '#8a5a34' } },
    { name: 'Golden Field', config: { backgroundColor: '#3a1c22', horizonColor: '#d98a45', tuftColor: '#fff1d6', seedColor: '#4a2412', wind: 0.7 } },
    { name: 'Botanical Plate', config: { backgroundColor: '#f5f1e6', horizonColor: '#efe8d6', tuftColor: '#5d6b58', seedColor: '#3d2f22', seedCount: 22, seedSize: 1.3, wind: 0.2 } },
    { name: 'Night Breeze', config: { backgroundColor: '#05070f', horizonColor: '#1a2440', tuftColor: '#c9d8ff', seedColor: '#8fa2d6', seedCount: 60, seedSize: 0.8 } },
  ],
  configSchema: dandelionDriftConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
