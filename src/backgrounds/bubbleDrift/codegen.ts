import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { BubbleDriftConfig } from './types';

export const generateCode = (config: BubbleDriftConfig) =>
  createStandaloneHtml({ title: 'Bubble Drift', config, runtime, backgroundColor: config.backgroundColor });
