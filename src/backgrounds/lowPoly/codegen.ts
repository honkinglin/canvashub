import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { LowPolyConfig } from './types';

export const generateCode = (config: LowPolyConfig) =>
  createStandaloneHtml({ title: 'Low Poly', config, runtime, backgroundColor: config.backgroundColor });
