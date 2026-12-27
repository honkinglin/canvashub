import type { BackgroundModule } from '../../types';
import { defaultConfig, retroHorizonConfigSchema, type RetroHorizonConfig } from './types';

export const retroHorizonModule: BackgroundModule<RetroHorizonConfig> = {
  id: 'retro-horizon',
  name: 'Retro Horizon',
  description: 'A glowing perspective grid scrolls toward you under a striped sun; the pointer slides the camera sideways.',
  category: 'geometry',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-12-06',
  defaultConfig,
  presets: [
    { name: 'Night Drive', config: { backgroundColor: '#020617', skyColor: '#0c2a5c', gridColor: '#22d3ee', sunTopColor: '#fef08a', sunBottomColor: '#f472b6' } },
    { name: 'Toxic', config: { backgroundColor: '#050a02', skyColor: '#1a2e05', gridColor: '#a3e635', sunTopColor: '#fef9c3', sunBottomColor: '#22c55e' } },
    { name: 'Mono', config: { backgroundColor: '#050505', skyColor: '#262626', gridColor: '#e5e5e5', sunTopColor: '#ffffff', sunBottomColor: '#737373' } },
  ],
  configSchema: retroHorizonConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
