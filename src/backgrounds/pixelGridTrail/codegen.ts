import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { PixelGridTrailConfig } from './types';

export const generateCode = (config: PixelGridTrailConfig) =>
  createStandaloneHtml({ title: 'Pixel Grid Trail', config, runtime, backgroundColor: config.backgroundColor });
