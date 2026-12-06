import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { OrbitTrailsConfig } from './types';

export const generateCode = (config: OrbitTrailsConfig) =>
  createStandaloneHtml({ title: 'Orbit Trails', config, runtime, backgroundColor: config.backgroundColor });
