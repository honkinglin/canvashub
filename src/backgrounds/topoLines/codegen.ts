import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { TopoLinesConfig } from './types';

export const generateCode = (config: TopoLinesConfig) =>
  createStandaloneHtml({ title: 'Topographic Contours', config, runtime, backgroundColor: config.backgroundColor });
