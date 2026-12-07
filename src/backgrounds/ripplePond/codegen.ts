import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { RipplePondConfig } from './types';

export const generateCode = (config: RipplePondConfig) =>
  createStandaloneHtml({ title: 'Ripple Pond', config, runtime, backgroundColor: config.backgroundColor });
