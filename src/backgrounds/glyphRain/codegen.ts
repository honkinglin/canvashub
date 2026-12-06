import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { GlyphRainConfig } from './types';

export const generateCode = (config: GlyphRainConfig) =>
  createStandaloneHtml({ title: 'Glyph Rain', config, runtime, backgroundColor: config.backgroundColor });
