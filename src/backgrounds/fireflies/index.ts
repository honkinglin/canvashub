import type { BackgroundModule } from '../../types';
import { defaultConfig, firefliesConfigSchema, type FirefliesConfig } from './types';

export const firefliesModule: BackgroundModule<FirefliesConfig> = {
  id: 'fireflies',
  name: 'Fireflies',
  description: 'Fireflies drift over a dark meadow and blink in slow waves while the grass sways; they gather around the pointer.',
  category: 'nature',
  interaction: 'hover',
  cost: 'low',
  added: '2026-12-27',
  defaultConfig,
  presets: [
    { name: 'Summer Dusk', config: { backgroundColor: '#1c1438', horizonColor: '#c4603f', grassColor: '#120a18', fireflyColor: '#ffe08a', fireflyCount: 50 } },
    { name: 'Deep Forest', config: { backgroundColor: '#020604', horizonColor: '#0d2a17', grassColor: '#010302', fireflyColor: '#9dff8a', fireflyCount: 130, fireflySize: 0.8, grassHeight: 0.38 } },
    { name: 'Blue Ghost', config: { backgroundColor: '#04061a', horizonColor: '#1a2b66', grassColor: '#02030d', fireflyColor: '#7fd4ff', sync: 0.1, blinkSpeed: 0.6, speed: 0.6 } },
    { name: 'In Unison', config: { sync: 1, fireflyCount: 160, fireflySize: 0.75, blinkSpeed: 1.2, fireflyColor: '#ffd75e' } },
  ],
  configSchema: firefliesConfigSchema,
  loadRender: () => import('./render').then((m) => m.render),
  loadCodegen: () => import('./codegen').then((m) => m.generateCode),
};
