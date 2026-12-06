import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { WaveDotsConfig } from './types';

export const generateCode = (config: WaveDotsConfig) =>
  createStandaloneHtml({ title: 'Wave Dots', config, runtime, backgroundColor: config.backgroundColor });
