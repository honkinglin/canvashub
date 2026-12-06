import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { EdgeLinkConfig } from './types';

export const generateCode = (config: EdgeLinkConfig) =>
  createStandaloneHtml({ title: 'Edge Link', config, runtime, backgroundColor: config.backgroundColor });
