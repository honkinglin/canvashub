import type { BackgroundModule } from '../../types';
import { defaultConfig, lowPolyConfigSchema, type LowPolyConfig } from './types';

export const lowPolyModule: BackgroundModule<LowPolyConfig> = {
  id: 'low-poly',
  name: 'Low Poly',
  description: 'A sheet of flat triangles rises and falls like folded paper; a soft light follows the pointer across the facets. Made to sit behind text.',
  category: 'geometry',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-22',
  defaultConfig,
  presets: [
    { name: 'Paper', config: { backgroundColor: '#c9cdd4', colorA: '#f4f4f2', colorB: '#e6e9ee', highlightColor: '#ffffff', relief: 0.8 } },
    { name: 'Emerald', config: { backgroundColor: '#03120e', colorA: '#0b5a45', colorB: '#1f8f5f', highlightColor: '#d9ffb8', facetSize: 80 } },
    { name: 'Wireframe', config: { backgroundColor: '#07080d', colorA: '#0e1220', colorB: '#161228', highlightColor: '#6ea8ff', edgeOpacity: 0.45, relief: 0.9 } },
  ],
  configSchema: lowPolyConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
