import type { BackgroundModule } from '../../types';
import { defaultConfig, glyphRainConfigSchema, type GlyphRainConfig } from './types';
import { render } from './render';
import { generateCode } from './codegen';

export const glyphRainModule: BackgroundModule<GlyphRainConfig> = {
  id: 'glyph-rain',
  name: 'Glyph Rain',
  description: 'Columns of falling characters with bright heads and fading trails; choose the character set, and glyphs near the pointer light up.',
  category: 'text',
  interaction: 'hover',
  cost: 'low',
  defaultConfig,
  configSchema: glyphRainConfigSchema,
  render,
  generateCode,
};
