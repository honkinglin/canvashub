import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { FloatingDustConfig } from './types';

export const generateCode = (config: FloatingDustConfig) =>
  createStandaloneHtml({ title: 'Floating Dust', config, runtime, backgroundColor: config.backgroundColor });
