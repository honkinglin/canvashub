import type { BackgroundModule } from '../../types';
import { defaultConfig, softBokehConfigSchema, type SoftBokehConfig } from './types';

export const softBokehModule: BackgroundModule<SoftBokehConfig> = {
  id: 'soft-bokeh',
  name: 'Soft Bokeh',
  description: 'Out-of-focus lights drift past as pale overlapping discs, slowly swelling and dimming. Made to sit behind text.',
  category: 'gradient',
  interaction: 'none',
  cost: 'low',
  added: '2026-12-30',
  defaultConfig,
  presets: [
    { name: 'Paper Lanterns', config: { backgroundColor: '#1a0a08', colorA: '#ff7a3d', colorB: '#ffc061', colorC: '#d63a4a', lightCount: 34, softness: 0.25 } },
    { name: 'Morning Window', config: { backgroundColor: '#f7f5f0', colorA: '#ffd9b8', colorB: '#cfe3f5', colorC: '#f6cfd6', brightness: 0.8 } },
    { name: 'Mint Glass', config: { backgroundColor: '#f1faf6', colorA: '#bfe8d6', colorB: '#c5e6f2', colorC: '#e3efb9', brightness: 0.75, softness: 0.1 } },
    { name: 'City Rain', config: { backgroundColor: '#04070f', colorA: '#3f7bff', colorB: '#ff4f8b', colorC: '#35d0c0', lightCount: 48, lightSize: 0.7, softness: 0.1 } },
  ],
  configSchema: softBokehConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
