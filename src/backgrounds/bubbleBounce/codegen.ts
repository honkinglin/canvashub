import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { BubbleBounceConfig } from './types';

export const generateCode = (config: BubbleBounceConfig) =>
  createStandaloneHtml({ title: 'Bubble Bounce', config, runtime, backgroundColor: config.backgroundColor });
