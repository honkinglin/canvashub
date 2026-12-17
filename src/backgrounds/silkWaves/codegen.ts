import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { SilkWavesConfig } from './types';

export const generateCode = (config: SilkWavesConfig) =>
  createStandaloneHtml({ title: 'Silk Waves', config, runtime, backgroundColor: config.backgroundColor });
