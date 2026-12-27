import type { BackgroundModule } from '../../types';
import { defaultConfig, cursorTrailConfigSchema, type CursorTrailConfig } from './types';

export const cursorTrailModule: BackgroundModule<CursorTrailConfig> = {
  id: 'cursor-trail',
  name: 'Cursor Trail',
  description: 'High-density micro particles with mouse-follow turbulence and cinematic trails.',
  category: 'particles',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-03-03',
  defaultConfig,
  presets: [
    { name: 'Ink', config: { backgroundColor: '#f5f5f4', particleColor: '#1c1917' } },
    { name: 'Ember', config: { backgroundColor: '#0c0503', particleColor: '#ff9f5a' } },
    { name: 'Cyan', config: { backgroundColor: '#020b10', particleColor: '#67e8f9' } },
  ],
  configSchema: cursorTrailConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
