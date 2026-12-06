import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { TextFlowConfig } from './types';

export const generateCode = (config: TextFlowConfig) =>
  createStandaloneHtml({ title: 'Text Flow', config, runtime, backgroundColor: config.backgroundColor });
