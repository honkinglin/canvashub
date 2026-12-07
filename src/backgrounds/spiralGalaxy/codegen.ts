import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { SpiralGalaxyConfig } from './types';

export const generateCode = (config: SpiralGalaxyConfig) =>
  createStandaloneHtml({ title: 'Spiral Galaxy', config, runtime, backgroundColor: config.backgroundColor });
