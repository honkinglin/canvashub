import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { PixelFireConfig } from './types';

export const generateCode = (config: PixelFireConfig) =>
  createStandaloneHtml({ title: 'Pixel Fire', config, runtime, backgroundColor: config.backgroundColor });
