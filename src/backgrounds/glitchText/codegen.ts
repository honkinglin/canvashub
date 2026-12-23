import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { GlitchTextConfig } from './types';

export const generateCode = (config: GlitchTextConfig) =>
  createStandaloneHtml({ title: 'Glitch Text', config, runtime, backgroundColor: config.backgroundColor });
