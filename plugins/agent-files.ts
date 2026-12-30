import fs from 'node:fs/promises';
import path from 'node:path';
import { rolldown } from 'rolldown';
import { createServer, type Plugin, type ResolvedConfig } from 'vite';

type Value = string | number | boolean;

/** The parts of src/types read below; the real ones need DOM settings this config lacks. */
interface Effect {
  id: string;
  name: string;
  description: string;
  category: string;
  interaction: 'none' | 'hover' | 'click';
  cost: 'low' | 'medium' | 'high';
  defaultConfig: Record<string, Value>;
  configSchema: { id: string; label: string; type: string; options?: { min?: number; max?: number; options?: string[] } }[];
  presets?: { name: string; config: Record<string, Value> }[];
}

const REPO = 'https://github.com/honkinglin/canvashub';
const ENTRY_ID = '\0canvashub-agent-entry';

const REACTS_TO = {
  none: 'nothing, it plays by itself',
  hover: 'pointer movement',
  click: 'clicks and taps',
};

const pascal = (id: string) => id.replace(/(^|-)([a-z])/g, (_, _dash, letter: string) => letter.toUpperCase());

/** The effect with the package's `mount`, as one ES module without imports. */
const bundleEffect = async (root: string, dir: string, effect: Effect, page: string) => {
  const from = (file: string) => JSON.stringify(path.join(root, file));
  const { id, name, description, category, interaction, cost, presets = [] } = effect;
  // The settings' descriptions only drive the site's controls, so they stay out of the file.
  const entry = [
    `import { mount as mountEffect } from ${from('src/package/index.ts')};`,
    `import { render } from ${from(`src/backgrounds/${dir}/render.ts`)};`,
    `export const defaultConfig = ${JSON.stringify(effect.defaultConfig, null, 2)};`,
    `export const presets = ${JSON.stringify(presets, null, 2)};`,
    `const effect = { ...${JSON.stringify({ id, name, description, category, interaction, cost, configSchema: [] })}, defaultConfig, presets, render };`,
    'export const mount = (canvas, options) => mountEffect(canvas, effect, options);',
  ].join('\n');

  const bundle = await rolldown({
    input: ENTRY_ID,
    logLevel: 'silent',
    plugins: [
      {
        name: 'canvashub:agent-entry',
        resolveId: (source) => (source === ENTRY_ID ? ENTRY_ID : null),
        load: (loadId) => (loadId === ENTRY_ID ? entry : null),
      },
    ],
  });
  try {
    const { output } = await bundle.generate({ format: 'es', minify: false });
    if (output.length !== 1 || output[0].imports.length) throw new Error(`agent files: ${id} is not one self-contained file`);
    const code = output[0].code.replace(/^\/\/#(end)?region.*\n/gm, '').replace(/\n{3,}/g, '\n\n');
    return `/* CanvasHub: ${name}. MIT License, ${REPO}\n * How to use it: ${page} */\n/* eslint-disable */\n${code}`;
  } finally {
    await bundle.close();
  }
};

const declarations = (effect: Effect) => {
  const presets = effect.presets ?? [];
  const names = presets.length ? presets.map((preset) => JSON.stringify(preset.name)).join(' | ') : 'never';
  const fields = effect.configSchema.map((item) => {
    const type = item.type === 'select' ? item.options!.options!.map((option) => JSON.stringify(option)).join(' | ') : typeof effect.defaultConfig[item.id];
    return `  ${item.id}: ${type};`;
  });
  return `/* CanvasHub: ${effect.name}. MIT License, ${REPO} */
export interface Config {
${fields.join('\n')}
}
export type PresetName = ${names};
export interface MountOptions {
  /** Start from this look instead of the default one. */
  preset?: PresetName;
  /** Values to change, on top of the default look or the preset. */
  config?: Partial<Config>;
  /** What the canvas fills. Default: the window if the canvas is directly in <body>, else its parent. */
  size?: 'parent' | 'window';
  /** Default: devicePixelRatio, at most maxPixelRatio. */
  pixelRatio?: number;
  /** Default: 2. */
  maxPixelRatio?: number;
  /** Show a still frame to visitors who ask for reduced motion. Default: true. */
  respectReducedMotion?: boolean;
  /** Stop drawing while scrolled out of view. Default: true. */
  pauseOffscreen?: boolean;
  /** Where pointer events are read from. Default: window, so it works under other content. */
  pointerTarget?: Window | HTMLElement;
}
export interface Background {
  readonly config: Config;
  readonly playing: boolean;
  update(config: Partial<Config>): void;
  setPreset(preset: PresetName | null, config?: Partial<Config>): void;
  /** Stops the animation and removes every listener. */
  destroy(): void;
}
export const defaultConfig: Config;
export const presets: { name: PresetName; config: Partial<Config> }[];
export function mount(canvas: HTMLCanvasElement, options?: MountOptions): Background;
`;
};

const isLight = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b >= 140;
};
const ground = (config: Record<string, Value>) => (isLight(String(config.backgroundColor)) ? 'light' : 'dark');
const groundsOf = (effect: Effect) => [effect.defaultConfig, ...(effect.presets ?? []).map((preset) => ({ ...effect.defaultConfig, ...preset.config }))].map(ground);

const accepts = ({ type, options = {} }: Effect['configSchema'][number]) => {
  if (type === 'select') return options.options!.map((option) => `\`"${option}"\``).join(', ');
  if (type === 'color') return '`#rrggbb`';
  if (type === 'boolean') return '`true`, `false`';
  if (type === 'text') return 'text';
  return options.min !== undefined && options.max !== undefined ? `${options.min} to ${Number(options.max.toFixed(2))}` : 'number';
};

const effectGuide = (effect: Effect, lead: string | undefined, site: string) => {
  const { id, name, defaultConfig, presets = [] } = effect;
  const file = `${site}effects/${id}`;
  const component = `${pascal(id)}Background`;
  const example = presets.length ? `{ preset: ${JSON.stringify(presets[0].name)} }` : '{}';
  const grounds = [{ name: 'default', ground: ground(defaultConfig) }, ...presets.map((preset) => ({ name: preset.name, ground: ground({ ...defaultConfig, ...preset.config }) }))];
  const light = grounds.filter((look) => look.ground === 'light').map((look) => look.name);
  const dark = grounds.filter((look) => look.ground === 'dark').map((look) => look.name);

  return `# ${name}

> ${effect.description}

- Category: ${effect.category}
- Reacts to: ${REACTS_TO[effect.interaction]}
- Cost per frame: ${effect.cost}
- Looks with a dark background (use light text): ${dark.join(', ') || 'none'}
- Looks with a light background (use dark text): ${light.join(', ') || 'none'}
- Live demo: ${site}bg/${id}
- Picture: ${site}og/${id}.jpg

## 1. Add the file

One self-contained ES module: no dependencies, nothing to install, MIT licensed. Copy it into the project; do not load it from this site at run time.

\`\`\`bash
curl -fsSL ${file}.js -o ${id}.js
curl -fsSL ${file}.d.ts -o ${id}.d.ts   # TypeScript projects only
\`\`\`

Put both files side by side, wherever the project keeps such code. Do not edit or reformat them; every setting below goes through \`mount\`.

## 2. Mount it

Give the canvas a wrapper that has a size. The canvas fills its wrapper and follows it when it resizes.

React (TypeScript). It cleans up after itself, so Strict Mode is fine:

\`\`\`tsx
'use client'; // only needed with React Server Components, such as Next.js

import { useEffect, useRef } from 'react';
import { mount } from './${id}.js';

export function ${component}() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const background = mount(ref.current!, ${example});
    return () => background.destroy();
  }, []);

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' }}>
      <canvas ref={ref} />
    </div>
  );
}
\`\`\`

Plain HTML:

\`\`\`html
<div aria-hidden="true" style="position: fixed; inset: 0; z-index: -1; pointer-events: none">
  <canvas id="background"></canvas>
</div>
<script type="module">
  import { mount } from './${id}.js';
  mount(document.getElementById('background'), ${example});
</script>
\`\`\`

Vue, Svelte, Angular and others: call \`mount(canvas, options)\` once the element is in the page (\`onMounted\`, \`onMount\`, \`ngAfterViewInit\`) and \`destroy()\` when it leaves. Never call \`mount\` during server rendering; importing the file there is safe.

Behind one section instead of the whole page: give the section \`position: relative; isolation: isolate; overflow: hidden\` and use \`position: absolute\` instead of \`fixed\` on the wrapper.

## 3. Options

\`mount(canvas, { preset, config })\`: \`preset\` picks a look, \`config\` changes single values on top of it. Leave both out for the default look. The returned object has \`update(config)\`, \`setPreset(name)\` and \`destroy()\`.

It already shows a still frame to visitors who ask for reduced motion, stops drawing when scrolled out of view, and limits itself to 2 pixels per CSS pixel. Do not build these again.

| Key | Meaning | Accepts | Default |
| --- | --- | --- | --- |
${effect.configSchema.map((item) => `| \`${item.id}\` | ${item.label} | ${accepts(item)} | \`${JSON.stringify(defaultConfig[item.id])}\` |`).join('\n')}

${lead ? `To match a brand color, set \`${lead}\` to it first, then move the other colors towards the same hue. Keep \`backgroundColor\` about as dark or light as it is.` : ''}

## Presets

${presets.map((preset) => `- \`${preset.name}\`: \`${JSON.stringify(preset.config)}\``).join('\n')}

## 4. Check the result

1. The background moves and the browser console has no errors.
2. If nothing shows, an element in front has an opaque background (often \`#root\`, \`main\` or a layout wrapper), \`html\` and \`body\` both have one, or the wrapper has no height.
3. Text on top is readable at every moment, not only in one frame. If not, put a half-transparent layer in the background color between the effect and the text.
4. Links and buttons on top still work, and the page has no new scrollbar at phone width.

Other effects and general advice: ${site}llms.txt
`.replace(/\n{3,}/g, '\n\n');
};

const catalog = (effects: Effect[], site: string) => {
  const categories = [...new Set(effects.map((effect) => effect.category))];
  const line = (effect: Effect) => {
    const grounds = new Set(groundsOf(effect));
    const tones = grounds.size === 2 ? 'dark or light' : [...grounds][0];
    return `- [${effect.name}](${site}effects/${effect.id}.md): ${effect.description} (background: ${tones}; reacts to: ${effect.interaction === 'none' ? 'nothing' : REACTS_TO[effect.interaction]}; cost: ${effect.cost})`;
  };
  return `# CanvasHub

> ${effects.length} animated canvas backgrounds for websites. Each is one self-contained JavaScript file to copy into a project: no dependencies, no build step, MIT licensed. This page is for coding agents.

## How to add one

1. Choose an effect from the list below. If the user named one, use that. If not, pick two or three that suit the site and let the user decide; they can see them at ${site}bg/<id>.
2. Fetch its guide, ${site}effects/<id>.md. It has the commands, code for React and plain HTML, every setting with its range, the presets, and what to check.
3. Follow the guide. Use the file it names as it is; do not rewrite the effect from memory or from a screenshot.

## How to choose

- Match the page's text. Most effects are dark and need light text. "dark or light" below means at least one preset has the other tone.
- Behind text, calm effects work best: gradients, slow lines and sparse particles. Keep busy ones such as fireworks and text effects for a hero section or an empty state.
- Use one effect per screen. Prefer "low" cost on pages that already do a lot.
- An effect that reacts to clicks still lets links and buttons on top work.

${categories.map((category) => `## ${category[0].toUpperCase()}${category.slice(1)}\n\n${effects.filter((effect) => effect.category === category).map(line).join('\n')}`).join('\n\n')}

## Optional

- [Gallery](${site}): every effect live, for people
- [Source code](${REPO})
`;
};

/**
 * Writes what coding agents need to add an effect to a project: llms.txt with the way to
 * choose one, and for each effect a guide (effects/<id>.md) and its code as one ES module
 * (effects/<id>.js, with types beside it), made from the same sources as the site.
 */
export function agentFiles(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'canvashub-agent-files',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const { root } = config;
      const outDir = path.resolve(root, config.build.outDir);
      const site = process.env.SITE_URL?.replace(/\/?$/, '/') ?? config.base;

      const server = await createServer({
        configFile: false,
        root,
        logLevel: 'silent',
        server: { middlewareMode: true, hmr: false },
        appType: 'custom',
      });
      let effects: Effect[];
      let leadColor: (effect: Effect) => string | undefined;
      try {
        effects = (await server.ssrLoadModule('/src/backgrounds/index.ts')).backgrounds;
        leadColor = (await server.ssrLoadModule('/src/lib/brandColor.ts')).leadColor;
      } finally {
        await server.close();
      }

      const dirs = new Map<string, string>();
      for (const dir of await fs.readdir(path.join(root, 'src/backgrounds'))) {
        const source = await fs.readFile(path.join(root, 'src/backgrounds', dir, 'index.ts'), 'utf8').catch(() => '');
        const id = source.match(/id: '([^']+)'/)?.[1];
        if (id) dirs.set(id, dir);
      }

      await fs.mkdir(path.join(outDir, 'effects'), { recursive: true });
      await Promise.all(
        effects.map(async (effect) => {
          const dir = dirs.get(effect.id);
          if (!dir) throw new Error(`agent files: no folder found for ${effect.id}`);
          const file = path.join(outDir, 'effects', effect.id);
          await fs.writeFile(`${file}.js`, await bundleEffect(root, dir, effect, `${site}effects/${effect.id}.md`));
          await fs.writeFile(`${file}.d.ts`, declarations(effect));
          await fs.writeFile(`${file}.md`, effectGuide(effect, leadColor(effect), site));
        })
      );
      await fs.writeFile(path.join(outDir, 'llms.txt'), catalog(effects, site));
      config.logger.info(`agent files: llms.txt and ${effects.length} effect guides`);
    },
  };
}
