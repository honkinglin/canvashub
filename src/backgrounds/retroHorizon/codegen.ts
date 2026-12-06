import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { RetroHorizonConfig } from './types';

export const generateCode = (config: RetroHorizonConfig) =>
  createStandaloneHtml({ title: 'Retro Horizon', config, runtime, backgroundColor: config.backgroundColor });
