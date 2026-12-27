import type { BackgroundModule } from '../../types';
import { defaultConfig, pixelGridTrailConfigSchema, type PixelGridTrailConfig } from './types';

export const pixelGridTrailModule: BackgroundModule<PixelGridTrailConfig> = {
  id: 'pixel-grid-trail',
  name: 'Pixel Grid Trail',
  description: 'Dark pixel grid lit by colorful mouse trails that fade and spread across nearby cells.',
  category: 'pixel',
  interaction: 'hover',
  cost: 'medium',
  added: '2026-03-17',
  defaultConfig,
  presets: [
    { name: 'Ocean', config: { backgroundColor: '#020c18', baseCellColor: '#0b1b2e', color1: '#03045e', color2: '#0077b6', color3: '#00b4d8', color4: '#90e0ef', color5: '#caf0f8' } },
    { name: 'Forest', config: { backgroundColor: '#050a05', baseCellColor: '#0f1a10', color1: '#1b4332', color2: '#2d6a4f', color3: '#52b788', color4: '#b7e4c7', color5: '#fefae0' } },
    { name: 'Sunset', config: { backgroundColor: '#140608', baseCellColor: '#241014', color1: '#3d0c11', color2: '#9d0208', color3: '#e85d04', color4: '#faa307', color5: '#ffea8a' } },
  ],
  configSchema: pixelGridTrailConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
