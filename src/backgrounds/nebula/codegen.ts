import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { NebulaConfig } from './types';

export const generateCode = (config: NebulaConfig) =>
  createStandaloneHtml({ title: 'Nebula', config, runtime, backgroundColor: config.backgroundColor });
