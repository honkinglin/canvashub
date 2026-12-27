import type { BackgroundModule } from '../../types';
import { defaultConfig, glitchTextConfigSchema, type GlitchTextConfig } from './types';

export const glitchTextModule: BackgroundModule<GlitchTextConfig> = {
  id: 'glitch-text',
  name: 'Glitch Text',
  description: 'Your own words torn by a bad signal: bands slip sideways, colors split and scanlines crawl; the pointer disturbs the lines it passes over.',
  category: 'text',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-22',
  defaultConfig,
  presets: [
    { name: 'Terminal', config: { backgroundColor: '#030a05', textColor: '#7dffa0', colorA: '#0f7a3a', colorB: '#d6ffe0', colorSplit: 3, scanlines: 0.7 } },
    { name: 'Misprint', config: { backgroundColor: '#f3efe6', textColor: '#1a1a1a', colorA: '#ff4b3e', colorB: '#0097d8', colorSplit: 8, glitchRate: 0.2, scanlines: 0 } },
    { name: 'Meltdown', config: { backgroundColor: '#12000a', textColor: '#fff2d9', colorA: '#ff0044', colorB: '#ffb300', intensity: 0.9, glitchRate: 1.2, colorSplit: 10 } },
  ],
  configSchema: glitchTextConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
