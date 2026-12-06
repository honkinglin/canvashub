import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { StarfieldWarpConfig } from './types';

export const generateCode = (config: StarfieldWarpConfig) =>
  createStandaloneHtml({ title: 'Starfield Warp', config, runtime, backgroundColor: config.backgroundColor });
