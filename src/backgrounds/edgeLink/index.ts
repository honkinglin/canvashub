import type { BackgroundModule } from '../../types';
import { defaultConfig, edgeLinkConfigSchema, type EdgeLinkConfig } from './types';

export const edgeLinkModule: BackgroundModule<EdgeLinkConfig> = {
  id: 'edge-link',
  name: 'Edge Link',
  description: 'Dots drift in from the edges, pulse in alpha, and connect with nearby nodes plus cursor.',
  category: 'lines',
  interaction: 'hover',
  cost: 'low',
  added: '2026-03-05',
  defaultConfig,
  presets: [
    { name: 'Ice', config: { backgroundColor: '#020817', nodeColor: '#7dd3fc', lineColor: '#475569' } },
    { name: 'Paper', config: { backgroundColor: '#f8fafc', nodeColor: '#e11d48', lineColor: '#94a3b8' } },
    { name: 'Gold', config: { backgroundColor: '#0a0805', nodeColor: '#fbbf24', lineColor: '#78716c' } },
  ],
  configSchema: edgeLinkConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
