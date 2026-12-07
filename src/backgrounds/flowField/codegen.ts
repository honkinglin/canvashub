import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { FlowFieldConfig } from './types';

export const generateCode = (config: FlowFieldConfig) =>
  createStandaloneHtml({ title: 'Flow Field', config, runtime, backgroundColor: config.backgroundColor });
