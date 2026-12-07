import type { BackgroundModule } from '../../types';
import { defaultConfig, textFlowConfigSchema, type TextFlowConfig } from './types';
import { render } from './render';

export const textFlowModule: BackgroundModule<TextFlowConfig> = {
  id: 'text-flow',
  name: 'Text Flow',
  description: 'Particles emit from text and drift through a configurable flow field and gravity.',
  category: 'text',
  interaction: 'none',
  cost: 'medium',
  defaultConfig,
  configSchema: textFlowConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
