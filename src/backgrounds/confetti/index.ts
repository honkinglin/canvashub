import type { BackgroundModule } from '../../types';
import { defaultConfig, confettiConfigSchema, type ConfettiConfig } from './types';

export const confettiModule: BackgroundModule<ConfettiConfig> = {
  id: 'confetti',
  name: 'Confetti Drift',
  description: 'Colorful floating particles with gentle wind and mouse-driven horizontal flow.',
  category: 'particles',
  interaction: 'hover',
  cost: 'low',
  added: '2026-03-04',
  defaultConfig,
  presets: [
    { name: 'Pastel', config: { backgroundColor: '#fbf8f3', colorA: '#f9a8d4', colorB: '#a5b4fc', colorC: '#86efac', colorD: '#fde68a', colorE: '#fdba74' } },
    { name: 'Gold Night', config: { backgroundColor: '#07070c', colorA: '#fde68a', colorB: '#facc15', colorC: '#eab308', colorD: '#fef3c7', colorE: '#ffffff' } },
    { name: 'Ocean', config: { backgroundColor: '#031424', colorA: '#0ea5e9', colorB: '#22d3ee', colorC: '#a5f3fc', colorD: '#38bdf8', colorE: '#f0f9ff' } },
  ],
  configSchema: confettiConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
