import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { ParticleConfig } from './types';

export const generateCode = (config: ParticleConfig) =>
  createStandaloneHtml({ title: 'Network Particles', config, runtime, backgroundColor: config.backgroundColor });
