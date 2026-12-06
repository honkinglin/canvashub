import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { RainShowerConfig } from './types';

export const generateCode = (config: RainShowerConfig) =>
  createStandaloneHtml({ title: 'Rain Shower', config, runtime, backgroundColor: config.backgroundColor });
