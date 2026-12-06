import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { CursorTrailConfig } from './types';

export const generateCode = (config: CursorTrailConfig) =>
  createStandaloneHtml({ title: 'Cursor Trail', config, runtime, backgroundColor: config.backgroundColor });
