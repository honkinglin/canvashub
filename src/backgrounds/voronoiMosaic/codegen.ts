import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { VoronoiMosaicConfig } from './types';

export const generateCode = (config: VoronoiMosaicConfig) =>
  createStandaloneHtml({ title: 'Voronoi Mosaic', config, runtime, backgroundColor: config.backgroundColor });
