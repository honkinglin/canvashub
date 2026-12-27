import type { BackgroundModule } from '../../types';
import { defaultConfig, branchLinesConfigSchema, type BranchLinesConfig } from './types';

export const branchLinesModule: BackgroundModule<BranchLinesConfig> = {
  id: 'branch-lines',
  name: 'Branch Lines',
  description: 'Neon branching lines grow from center, split recursively, and paint colorful trails.',
  category: 'lines',
  interaction: 'none',
  cost: 'medium',
  added: '2026-03-06',
  defaultConfig,
  presets: [
    { name: 'Black', config: { backgroundColor: '#000000', shadowBlur: 2 } },
    { name: 'Fine Lines', config: { backgroundColor: '#111827', initialWidth: 4, widthDecay: 1.1 } },
    { name: 'Slow Bloom', config: { backgroundColor: '#1c1917', speed: 2, hueShiftSpeed: 0.3 } },
  ],
  configSchema: branchLinesConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
