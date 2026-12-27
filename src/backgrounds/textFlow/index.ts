import type { BackgroundModule } from '../../types';
import { defaultConfig, textFlowConfigSchema, type TextFlowConfig } from './types';

export const textFlowModule: BackgroundModule<TextFlowConfig> = {
  id: 'text-flow',
  name: 'Text Flow',
  description: 'Particles emit from text and drift through a configurable flow field and gravity.',
  category: 'text',
  interaction: 'none',
  cost: 'medium',
  added: '2026-03-04',
  defaultConfig,
  presets: [
    { name: 'Night', config: { backgroundColor: '#0b0b10' } },
    { name: 'Breeze', config: { backgroundColor: '#f1f5f9', gravityDirection: 0, gravityForce: 8 } },
    { name: 'Dusk', config: { backgroundColor: '#1e1b2e' } },
  ],
  configSchema: textFlowConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
