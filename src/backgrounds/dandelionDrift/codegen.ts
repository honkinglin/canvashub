import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { DandelionDriftConfig } from './types';

export const generateCode = (config: DandelionDriftConfig) =>
  createStandaloneHtml({ title: 'Dandelion Drift', config, runtime, backgroundColor: config.backgroundColor });
