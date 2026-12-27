import type { BackgroundModule } from '../../types';
import { defaultConfig, flowTrianglesConfigSchema, type FlowTrianglesConfig } from './types';

export const flowTrianglesModule: BackgroundModule<FlowTrianglesConfig> = {
  id: 'flow-triangles',
  name: 'Flow Triangles',
  description: 'Pointer-driven triangle particles flow through a procedural vector field with smooth color drift.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  added: '2026-03-06',
  defaultConfig,
  presets: [
    { name: 'Night', config: { backgroundColor: '#0b0d12', hueSaturation: 60, lightnessMin: 45, lightnessMax: 65 } },
    { name: 'Vivid', config: { hueSaturation: 85, lightnessMin: 50, lightnessMax: 65 } },
    { name: 'Mist', config: { hueSaturation: 15, lightnessMin: 75, lightnessMax: 90 } },
  ],
  configSchema: flowTrianglesConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
