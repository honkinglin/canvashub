import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { MorningMistConfig } from './types';

export const generateCode = (config: MorningMistConfig) =>
  createStandaloneHtml({ title: 'Morning Mist', config, runtime, backgroundColor: config.backgroundColor });
