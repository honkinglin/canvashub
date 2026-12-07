import type { BackgroundModule } from '../../types';
import { defaultConfig, retroHorizonConfigSchema, type RetroHorizonConfig } from './types';
import { render } from './render';

export const retroHorizonModule: BackgroundModule<RetroHorizonConfig> = {
  id: 'retro-horizon',
  name: 'Retro Horizon',
  description: 'A glowing perspective grid scrolls toward you under a striped sun; the pointer slides the camera sideways.',
  category: 'geometry',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: retroHorizonConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
