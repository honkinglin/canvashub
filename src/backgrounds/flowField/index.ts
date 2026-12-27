import type { BackgroundModule } from '../../types';
import { defaultConfig, flowFieldConfigSchema, type FlowFieldConfig } from './types';

export const flowFieldModule: BackgroundModule<FlowFieldConfig> = {
  id: 'flow-field',
  name: 'Flow Field',
  description: 'Hundreds of particles ride an invisible noise current, weaving silky trails; the pointer stirs a whirlpool.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-07',
  defaultConfig,
  presets: [
    { name: 'Ember', config: { backgroundColor: '#0c0604', colorA: '#ff7a3d', colorB: '#ffd166' } },
    { name: 'Ink', config: { backgroundColor: '#f3f4f6', colorA: '#111827', colorB: '#2563eb', lineOpacity: 0.6 } },
    { name: 'Moss', config: { backgroundColor: '#050a06', colorA: '#a3e635', colorB: '#22d3ee' } },
  ],
  configSchema: flowFieldConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
