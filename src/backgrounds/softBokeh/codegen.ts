import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { SoftBokehConfig } from './types';

export const generateCode = (config: SoftBokehConfig) =>
  createStandaloneHtml({ title: 'Soft Bokeh', config, runtime, backgroundColor: config.backgroundColor });
