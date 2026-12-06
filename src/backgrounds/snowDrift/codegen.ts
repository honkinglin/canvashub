import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { SnowDriftConfig } from './types';

export const generateCode = (config: SnowDriftConfig) =>
  createStandaloneHtml({ title: 'Snow Drift', config, runtime, backgroundColor: config.backgroundColor });
