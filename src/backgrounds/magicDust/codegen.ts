import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { MagicDustConfig } from './types';

export const generateCode = (config: MagicDustConfig) =>
  createStandaloneHtml({ title: 'Magic Dust', config, runtime, backgroundColor: config.backgroundColor });
