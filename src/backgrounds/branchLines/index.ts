import type { BackgroundModule } from '../../types';
import { defaultConfig, branchLinesConfigSchema, type BranchLinesConfig } from './types';
import { render } from './render';

export const branchLinesModule: BackgroundModule<BranchLinesConfig> = {
  id: 'branch-lines',
  name: 'Branch Lines',
  description: 'Neon branching lines grow from center, split recursively, and paint colorful trails.',
  category: 'lines',
  interaction: 'none',
  cost: 'high',
  defaultConfig,
  configSchema: branchLinesConfigSchema,
  render,
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
