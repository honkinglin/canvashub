import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { IsoBlocksConfig } from './types';

export const generateCode = (config: IsoBlocksConfig) =>
  createStandaloneHtml({ title: 'Isometric Blocks', config, runtime, backgroundColor: config.backgroundColor });
