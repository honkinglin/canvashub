import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { ConfettiConfig } from './types';

export const generateCode = (config: ConfettiConfig) =>
  createStandaloneHtml({ title: 'Confetti Drift', config, runtime, backgroundColor: config.backgroundColor });
