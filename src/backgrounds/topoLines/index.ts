import type { BackgroundModule } from '../../types';
import { defaultConfig, topoLinesConfigSchema, type TopoLinesConfig } from './types';

export const topoLinesModule: BackgroundModule<TopoLinesConfig> = {
  id: 'topo-lines',
  name: 'Topographic Contours',
  description: 'Contour lines of a slowly shifting noise terrain, traced live; the pointer raises a hill the lines flow around.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-06',
  defaultConfig,
  presets: [
    { name: 'Blueprint', config: { backgroundColor: '#0b2a55', lineColor: '#9cc3ff', accentColor: '#ffffff' } },
    { name: 'Paper Map', config: { backgroundColor: '#efeee8', lineColor: '#8a7f6a', accentColor: '#c2410c', lineOpacity: 0.8 } },
    { name: 'Night Survey', config: { backgroundColor: '#050806', lineColor: '#4ade80', accentColor: '#facc15' } },
  ],
  configSchema: topoLinesConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
