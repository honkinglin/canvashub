import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { ClassicFireworksConfig } from './types';

export const generateCode = (config: ClassicFireworksConfig) =>
  createStandaloneHtml({ title: 'Classic Fireworks', config, runtime, backgroundColor: config.backgroundColor });
