import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { AuroraVeilConfig } from './types';

export const generateCode = (config: AuroraVeilConfig) =>
  createStandaloneHtml({ title: 'Aurora Veil', config, runtime, backgroundColor: config.backgroundColor });
