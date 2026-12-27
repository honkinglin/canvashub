import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { KaleidoscopeConfig } from './types';

export const generateCode = (config: KaleidoscopeConfig) =>
  createStandaloneHtml({ title: 'Kaleidoscope', config, runtime, backgroundColor: config.backgroundColor });
