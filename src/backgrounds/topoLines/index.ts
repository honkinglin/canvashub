import type { BackgroundModule } from '../../types';
import { defaultConfig, topoLinesConfigSchema, type TopoLinesConfig } from './types';
import { render } from './render';

export const topoLinesModule: BackgroundModule<TopoLinesConfig> = {
  id: 'topo-lines',
  name: 'Topographic Contours',
  description: 'Contour lines of a slowly shifting noise terrain, traced live; the pointer raises a hill the lines flow around.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: topoLinesConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
