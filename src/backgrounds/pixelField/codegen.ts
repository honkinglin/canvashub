import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { PixelFieldConfig } from './types';

export const generateCode = (config: PixelFieldConfig) =>
  createStandaloneHtml({ title: 'Pixel Field', config, runtime, backgroundColor: config.backgroundColor });
