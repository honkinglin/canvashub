import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { LiquidGradientConfig } from './types';

export const generateCode = (config: LiquidGradientConfig) =>
  createStandaloneHtml({ title: 'Liquid Gradient', config, runtime, backgroundColor: config.backgroundColor });
