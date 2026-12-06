import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { MeshGlowConfig } from './types';

export const generateCode = (config: MeshGlowConfig) =>
  createStandaloneHtml({ title: 'Mesh Glow', config, runtime, backgroundColor: config.backgroundColor });
