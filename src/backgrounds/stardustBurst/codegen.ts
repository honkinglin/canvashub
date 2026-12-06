import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { StardustBurstConfig } from './types';

export const generateCode = (config: StardustBurstConfig) =>
  createStandaloneHtml({ title: 'Stardust Burst', config, runtime, backgroundColor: config.backgroundColor });
