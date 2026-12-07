import type { BackgroundModule } from '../../types';
import { defaultConfig, cursorTrailConfigSchema, type CursorTrailConfig } from './types';
import { render } from './render';

export const cursorTrailModule: BackgroundModule<CursorTrailConfig> = {
  id: 'cursor-trail',
  name: 'Cursor Trail',
  description: 'High-density micro particles with mouse-follow turbulence and cinematic trails.',
  category: 'particles',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: cursorTrailConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
