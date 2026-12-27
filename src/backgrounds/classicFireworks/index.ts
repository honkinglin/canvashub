import type { BackgroundModule } from '../../types';
import { defaultConfig, classicFireworksConfigSchema, type ClassicFireworksConfig } from './types';

export const classicFireworksModule: BackgroundModule<ClassicFireworksConfig> = {
  id: 'classic-fireworks',
  name: 'Classic Fireworks',
  description: 'Rockets launch from the ground, burst into particles, and blend with bright additive trails.',
  category: 'fireworks',
  interaction: 'click',
  cost: 'low',
  added: '2026-03-06',
  defaultConfig,
  presets: [
    { name: 'Slow Night', config: { backgroundColor: '#020617', hueShiftSpeed: 6, autoLaunchInterval: 1800 } },
    { name: 'Festival', config: { autoLaunchInterval: 450, particleCount: 50 } },
    { name: 'Dusk', config: { backgroundColor: '#12061a', hueShiftSpeed: 60 } },
  ],
  configSchema: classicFireworksConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
