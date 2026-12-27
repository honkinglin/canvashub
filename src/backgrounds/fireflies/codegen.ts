import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { FirefliesConfig } from './types';

export const generateCode = (config: FirefliesConfig) =>
  createStandaloneHtml({ title: 'Fireflies', config, runtime, backgroundColor: config.backgroundColor });
