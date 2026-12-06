import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { FireworksBurstConfig } from './types';

export const generateCode = (config: FireworksBurstConfig) =>
  createStandaloneHtml({ title: 'Fireworks Burst', config, runtime, backgroundColor: config.backgroundColor });
