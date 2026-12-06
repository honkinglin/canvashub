import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { FlowTrianglesConfig } from './types';

export const generateCode = (config: FlowTrianglesConfig) =>
  createStandaloneHtml({ title: 'Flow Triangles', config, runtime, backgroundColor: config.backgroundColor });
