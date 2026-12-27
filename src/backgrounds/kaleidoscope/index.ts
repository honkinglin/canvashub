import type { BackgroundModule } from '../../types';
import { defaultConfig, kaleidoscopeConfigSchema, type KaleidoscopeConfig } from './types';

export const kaleidoscopeModule: BackgroundModule<KaleidoscopeConfig> = {
  id: 'kaleidoscope',
  name: 'Kaleidoscope',
  description: 'Pieces of colored glass tumble between mirrors and fold into a slowly turning star pattern; move the pointer to turn the tube.',
  category: 'geometry',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-27',
  defaultConfig,
  presets: [
    { name: 'Rose Window', config: { backgroundColor: '#12060f', colorA: '#c2184b', colorB: '#3a4fd8', colorC: '#e8a13a', colorD: '#7b2fb5', lineColor: '#0a0308', mirrors: 8, opacity: 0.85, lineWidth: 3.5, shapeCount: 34 } },
    { name: 'Paper Cut', config: { backgroundColor: '#f7f7f5', colorA: '#f2694b', colorB: '#f5c23e', colorC: '#58b8a5', colorD: '#3e64a8', opacity: 1, lineWidth: 0, shapeCount: 18 } },
    { name: 'Ice', config: { backgroundColor: '#06131f', colorA: '#8fd9ff', colorB: '#ffffff', colorC: '#3a8fd0', colorD: '#5ce0d8', lineColor: '#e9fbff', opacity: 0.22, lineWidth: 1, shapeCount: 32 } },
    { name: 'Fine Lines', config: { backgroundColor: '#000000', lineColor: '#ffcf7a', opacity: 0, lineWidth: 1.1, mirrors: 8, shapeSize: 1.2 } },
  ],
  configSchema: kaleidoscopeConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
