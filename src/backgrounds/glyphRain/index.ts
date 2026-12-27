import type { BackgroundModule } from '../../types';
import { defaultConfig, glyphRainConfigSchema, type GlyphRainConfig } from './types';

export const glyphRainModule: BackgroundModule<GlyphRainConfig> = {
  id: 'glyph-rain',
  name: 'Glyph Rain',
  description: 'Columns of falling characters with bright heads and fading trails; choose the character set, and glyphs near the pointer light up.',
  category: 'text',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-06',
  defaultConfig,
  presets: [
    { name: 'Terminal', config: { charset: 'binary', backgroundColor: '#020802', glyphColor: '#22c55e', headColor: '#dcfce7', accentColor: '#86efac' } },
    { name: 'Amber CRT', config: { charset: 'hex', backgroundColor: '#0a0602', glyphColor: '#f59e0b', headColor: '#fff7d6', accentColor: '#fb7185' } },
    { name: 'Paper', config: { backgroundColor: '#f5f5f4', glyphColor: '#78716c', headColor: '#0c0a09', accentColor: '#dc2626' } },
  ],
  configSchema: glyphRainConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
