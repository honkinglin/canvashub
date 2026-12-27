import type { BackgroundModule } from '../../types';
import { defaultConfig, liquidGradientConfigSchema, type LiquidGradientConfig } from './types';

export const liquidGradientModule: BackgroundModule<LiquidGradientConfig> = {
  id: 'liquid-gradient',
  name: 'Liquid Gradient',
  description: 'Colors pour and fold into each other like slow liquid paint; the pointer stirs a soft whirlpool into the flow.',
  category: 'gradient',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-12-16',
  defaultConfig,
  presets: [
    { name: 'Lagoon', config: { backgroundColor: '#03222b', colorA: '#0e7490', colorB: '#2dd4bf', colorC: '#ecfeff', scale: 1.3 } },
    { name: 'Peach Milk', config: { backgroundColor: '#fde8d7', colorA: '#f9b4a4', colorB: '#f472b6', colorC: '#fff7ed', warp: 0.8 } },
    { name: 'Molten', config: { backgroundColor: '#0a0503', colorA: '#7f1d1d', colorB: '#ea580c', colorC: '#fde047', warp: 1.6, speed: 0.5 } },
  ],
  configSchema: liquidGradientConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
