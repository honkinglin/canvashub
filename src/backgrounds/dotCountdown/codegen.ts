import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { DotCountdownConfig } from './types';

export const generateCode = (config: DotCountdownConfig) =>
  createStandaloneHtml({ title: 'Dot Countdown', config, runtime, backgroundColor: config.backgroundColor });
