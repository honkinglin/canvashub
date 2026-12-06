import type { ConfigRecord } from '../types';

interface StandaloneHtmlOptions {
  title: string;
  config: ConfigRecord;
  /** IIFE produced by a `render.ts?standalone` import; defines the global `CanvasHub`. */
  runtime: string;
  backgroundColor?: string;
}

export const createStandaloneHtml = ({ title, config, runtime, backgroundColor = '#000' }: StandaloneHtmlOptions) =>
  [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${title}</title>`,
    '  <style>',
    `    html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: ${backgroundColor}; }`,
    '    canvas { display: block; width: 100%; height: 100%; }',
    '  </style>',
    '</head>',
    '<body>',
    '  <canvas id="canvas"></canvas>',
    '  <script>',
    `const config = ${JSON.stringify(config, null, 2)};`,
    '',
    runtime.trim(),
    '',
    "CanvasHub.mount(document.getElementById('canvas'), config);",
    '  </script>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
