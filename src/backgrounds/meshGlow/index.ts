import type { BackgroundModule } from '../../types';
import { defaultConfig, meshGlowConfigSchema, type MeshGlowConfig } from './types';
import { render } from './render';
import { generateCode } from './codegen';

export const meshGlowModule: BackgroundModule<MeshGlowConfig> = {
  id: 'mesh-glow',
  name: 'Mesh Glow',
  description: 'Large soft color blobs drift and blend like a living mesh gradient, gently following the pointer. Made to sit behind text.',
  category: 'gradient',
  interaction: 'hover',
  cost: 'medium',
  defaultConfig,
  configSchema: meshGlowConfigSchema,
  render,
  generateCode,
};
