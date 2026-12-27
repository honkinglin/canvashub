import type { BackgroundModule } from '../../types';
import { defaultConfig, spiralGalaxyConfigSchema, type SpiralGalaxyConfig } from './types';

export const spiralGalaxyModule: BackgroundModule<SpiralGalaxyConfig> = {
  id: 'spiral-galaxy',
  name: 'Spiral Galaxy',
  description: 'Thousands of stars wheel around a glowing core in spiral arms; move the pointer to tilt the disk.',
  category: 'space',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-12-07',
  defaultConfig,
  presets: [
    { name: 'Andromeda', config: { backgroundColor: '#070312', coreColor: '#fbe7ff', armColor: '#a78bfa', accentColor: '#f472b6' } },
    { name: 'Red Giant', config: { backgroundColor: '#080302', coreColor: '#ffd6a5', armColor: '#ff8a5c', accentColor: '#ffd166' } },
    { name: 'Emerald', config: { backgroundColor: '#020806', coreColor: '#ecfccb', armColor: '#5eead4', accentColor: '#a3e635' } },
  ],
  configSchema: spiralGalaxyConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
