import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { BranchLinesConfig } from './types';

export const generateCode = (config: BranchLinesConfig) =>
  createStandaloneHtml({ title: 'Branch Lines', config, runtime, backgroundColor: config.backgroundColor });
