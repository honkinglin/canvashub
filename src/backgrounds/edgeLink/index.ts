import type { BackgroundModule } from '../../types';
import { defaultConfig, edgeLinkConfigSchema, type EdgeLinkConfig } from './types';
import { render } from './render';

export const edgeLinkModule: BackgroundModule<EdgeLinkConfig> = {
  id: 'edge-link',
  name: 'Edge Link',
  description: 'Dots drift in from the edges, pulse in alpha, and connect with nearby nodes plus cursor.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: edgeLinkConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
