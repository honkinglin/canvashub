import type { BackgroundModule } from '../../types';
import { defaultConfig, flowFieldConfigSchema, type FlowFieldConfig } from './types';
import { render } from './render';

export const flowFieldModule: BackgroundModule<FlowFieldConfig> = {
  id: 'flow-field',
  name: 'Flow Field',
  description: 'Hundreds of particles ride an invisible noise current, weaving silky trails; the pointer stirs a whirlpool.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: flowFieldConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
