import { createStandaloneHtml } from '../../runtime/codegen';
import runtime from './render.ts?standalone';
import type { MeteorShowerConfig } from './types';

export const generateCode = (config: MeteorShowerConfig) =>
  createStandaloneHtml({ title: 'Meteor Shower', config, runtime, backgroundColor: config.backgroundColor });
