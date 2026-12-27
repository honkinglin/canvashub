import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { InkWashConfig } from './types';

export const generateCode = (config: InkWashConfig) =>
  createStandaloneHtml({ title: 'Ink Wash', config, runtime, backgroundColor: config.backgroundColor });
