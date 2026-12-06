import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { AmbientFireworksConfig } from './types';

export const generateCode = (config: AmbientFireworksConfig) =>
  createStandaloneHtml({ title: 'Ambient Fireworks', config, runtime, backgroundColor: config.backgroundColor });
