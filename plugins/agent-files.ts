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

const rgba = (hex: Value) => `rgb(${[1, 3, 5].map((at) => parseInt(String(hex).slice(at, at + 2), 16)).join(' ')} / 0.8)`;

/** The effect's page opened in this look; it reads its settings from the address. */
const lookUrl = (effect: Effect, config: Record<string, Value>, site: string) =>
  `${site}bg/${effect.id}?${new URLSearchParams(Object.entries(config).map(([key, value]): [string, string] => [key, String(value)]))}`;

const accepts = ({ type, options = {} }: Effect['configSchema'][number]) => {
  if (type === 'select') return options.options!.map((option) => `\`"${option}"\``).join(', ');
  if (type === 'color') return '`#rrggbb`';
  if (type === 'boolean') return '`true`, `false`';
  if (type === 'text') return 'text';
  return options.min !== undefined && options.max !== undefined ? `${options.min} to ${Number(options.max.toFixed(2))}` : 'number';
};

const effectGuide = (effect: Effect, lead: string | undefined, lightPicture: string | undefined, site: string) => {
  const { id, name, defaultConfig, presets = [] } = effect;
  const file = `${site}effects/${id}`;
  const component = `${pascal(id)}Background`;
  const tone = ground(defaultConfig);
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
- Picture of the default look: ${site}og/${id}.jpg${lightPicture ? `
- Picture of ${lightPicture}, a light look: ${site}og/light/${id}.jpg` : ''}

## 1. Add the file

One self-contained ES module: no dependencies, nothing to install, MIT licensed. Copy it into the project; do not load it from this site at run time.

\`\`\`bash
curl -fsSL ${file}.js -o ${id}.js
curl -fsSL ${file}.d.ts -o ${id}.d.ts   # TypeScript projects only
\`\`\`

Put the files wherever the project keeps such code, side by side if you took both. Do not edit or reformat them; every setting below goes through \`mount\`.

## 2. Make room for it

The effect sits behind the page's content, so nothing in between may cover it. Before mounting, decide where it goes:

- **Behind the whole page.** Remove \`background\` from \`body\` and from every full-page wrapper such as \`#root\`, \`main\` or a layout element. Keep the page color on \`html\` only. If sections have their own opaque backgrounds, the effect shows only between them; then use one section instead.
- **Behind one section, such as the hero.** Use this when the page is made of opaque sections, or is long and mostly text. Give the section \`position: relative; isolation: isolate; overflow: hidden\`, and use \`position: absolute\` instead of \`fixed\` in the code below. The section's own background can stay.

## 3. Mount it

The wrapper needs a size; the canvas fills it and follows it. \`options\` below is empty, which gives the default look (${tone} background). If the user gave you options, use exactly those. Otherwise choose under "Options" and "Presets".

React (TypeScript). Render \`<${component} />\` once: as the first child of the app's layout for the whole page, or of the section. It cleans up after itself, so Strict Mode is fine:

\`\`\`tsx
'use client'; // only needed with React Server Components, such as Next.js

import { useEffect, useRef } from 'react';
import { mount, type MountOptions } from './${id}.js';

const options: MountOptions = {};

export function ${component}() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const background = mount(ref.current!, options);
    return () => background.destroy();
  }, []);

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none' }}>
      <canvas ref={ref} />
    </div>
  );
}
\`\`\`

For the whole page, no parent of it may have \`transform\` or \`filter\`, which make \`fixed\` relative to that parent; if one does, render it higher up.

Plain HTML. Put the wrapper first in \`<body>\` (or first in the section) and the script last in \`<body>\`:

\`\`\`html
<div aria-hidden="true" style="position: fixed; inset: 0; z-index: -1; pointer-events: none">
  <canvas id="background"></canvas>
</div>
<script type="module">
  import { mount } from './${id}.js';

  const options = {};
  mount(document.getElementById('background'), options);
</script>
\`\`\`

Browsers load modules only over HTTP. The effect works on any web host and local server, but not when the HTML file is opened by double-clicking it (\`file://\`). Tell the user if they work that way.

Vue, Svelte, Angular and others: call \`mount(canvas, options)\` once the element is in the page (\`onMounted\`, \`onMount\`, \`ngAfterViewInit\`) and \`destroy()\` when it leaves. Never call \`mount\` during server rendering; importing the file there is safe.

## 4. Options

\`mount(canvas, { preset, config })\`: \`preset\` picks a look, \`config\` changes single values on top of it. Leave both out for the default look. Do not combine a preset with options the user tuned unless they name it. The returned object has \`update(config)\`, \`setPreset(name)\` and \`destroy()\`.

It already shows a still frame to visitors who ask for reduced motion, stops drawing when scrolled out of view, and limits itself to 2 pixels per CSS pixel. Do not build these again.

| Key | Meaning | Accepts | Default |
| --- | --- | --- | --- |
${effect.configSchema.map((item) => `| \`${item.id}\` | ${item.label} | ${accepts(item)} | \`${JSON.stringify(defaultConfig[item.id])}\` |`).join('\n')}

### Match the site

- Set \`backgroundColor\` to the page's own background color, so no edge shows where the effect ends. Keep it on the same side, dark or light, as the look you started from.${lead ? `
- For a brand color, start with \`${lead}\` and move the other colors towards the same hue. On a dark background use the brand color or a lighter one. On a light background use a paler tint of it: the full color draws dark shapes through the text.` : ''}

## Presets

${presets.map((preset) => `- \`${preset.name}\` (${ground({ ...defaultConfig, ...preset.config })} background): \`${JSON.stringify(preset.config)}\`\n  Live: ${lookUrl(effect, preset.config, site)}`).join('\n')}

## 5. Keep the text readable

Aim for a contrast of 4.5:1 for body text (3:1 for large headings) against the strongest color that can pass behind it, not only against the background. If it falls short, in this order:

1. If the look is yours to choose, soften it: paler colors, or lower settings such as opacity, intensity, line width or count. Leave a look the user tuned as it is.
2. Put a backing in the page color behind the text blocks only, never over the whole effect. Small text over crisp lines or dots needs about 80% opacity; soft gradients need less:

\`\`\`css
.text-block {
  background: ${rgba(defaultConfig.backgroundColor)};
  box-shadow: 0 0 12px 12px ${rgba(defaultConfig.backgroundColor)};
}
\`\`\`

(That is this effect's default background color; use the one you set.)

## 6. Check the result

Use a real browser, headless is fine, at desktop and phone width (375px):

1. It moves: two screenshots a second apart differ. If the system asks for reduced motion, a still frame is correct.
2. If nothing shows, go back to step 2: something opaque covers it, or the wrapper has no height.
3. The text is readable in several screenshots taken seconds apart; the picture is different on every load.
4. There are no new console errors, links and buttons on top still work, and no sideways scrollbar appears.

Other effects and general advice: ${site}llms.txt
`.replace(/\n{3,}/g, '\n\n');
};

const catalog = (effects: Effect[], site: string) => {
  const categories = [...new Set(effects.map((effect) => effect.category))];
  const line = (effect: Effect) => {
    const grounds = new Set(groundsOf(effect));
    const light = (effect.presets ?? []).filter((preset) => ground({ ...effect.defaultConfig, ...preset.config }) === 'light').map((preset) => preset.name);
    const own = ground(effect.defaultConfig);
    const tones = grounds.size === 1 ? own : own === 'dark' ? `dark, or light with preset ${light.join(' or ')}` : 'light, or dark with a preset';
    return `- [${effect.name}](${site}effects/${effect.id}.md): ${effect.description} (background: ${tones}; reacts to: ${effect.interaction === 'none' ? 'nothing' : REACTS_TO[effect.interaction]}; cost: ${effect.cost})`;
  };
  return `# CanvasHub

> ${effects.length} animated canvas backgrounds for websites. Each is one self-contained JavaScript file to copy into a project: no dependencies, no build step, MIT licensed. This page is for coding agents.

## How to add one

1. Choose an effect from the list below. If the user named one, use that. If not, pick two or three that suit the site and let the user decide; they can see them at ${site}bg/<id>. If you cannot ask, take the calmest one that fits the site and say which others you considered.
2. Fetch its guide, ${site}effects/<id>.md. It has the commands, code for React and plain HTML, every setting with its range, the presets, and what to check.
3. Follow the guide. Use the file it names as it is; do not rewrite the effect from memory or from a screenshot.

## How to choose

- Match the page's text: a dark background needs light text, a light one dark text. Most effects are dark by default; the list names the presets that are light. The guides link a picture of the default look and, where there is one, of a light look.
- Decide where it goes. If the page is made of sections with their own backgrounds, put it behind the hero only; the guides show how.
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
      let lightLook: (effect: Effect) => Effect['defaultConfig'] | null;
      try {
        effects = (await server.ssrLoadModule('/src/backgrounds/index.ts')).backgrounds;
        leadColor = (await server.ssrLoadModule('/src/lib/brandColor.ts')).leadColor;
        lightLook = (await server.ssrLoadModule('/src/lib/galleryLook.ts')).lightLook;
      } finally {
        await server.close();
      }

      const dirs = new Map<string, string>();
      for (const dir of await fs.readdir(path.join(root, 'src/backgrounds'))) {
        const source = await fs.readFile(path.join(root, 'src/backgrounds', dir, 'index.ts'), 'utf8').catch(() => '');
        const id = source.match(/id: '([^']+)'/)?.[1];
        if (id) dirs.set(id, dir);
      }

      /** The preset shown in og/light/<id>.jpg, for effects that are dark by default (made by `npm run og`). */
      const lightPicture = async ({ id, defaultConfig, presets = [] }: Effect, look: Effect['defaultConfig'] | null) => {
        if (!look || look === defaultConfig) return undefined;
        const exists = await fs.access(path.join(outDir, 'og/light', `${id}.jpg`)).then(() => true, () => false);
        if (!exists) config.logger.warn(`agent files: no og/light/${id}.jpg, run \`npm run og -- --light ${id}\``);
        return exists ? presets.find((preset) => Object.entries({ ...defaultConfig, ...preset.config }).every(([key, value]) => look[key] === value))?.name : undefined;
      };

      await fs.mkdir(path.join(outDir, 'effects'), { recursive: true });
      await Promise.all(
        effects.map(async (effect) => {
          const dir = dirs.get(effect.id);
          if (!dir) throw new Error(`agent files: no folder found for ${effect.id}`);
          const file = path.join(outDir, 'effects', effect.id);
          await fs.writeFile(`${file}.js`, await bundleEffect(root, dir, effect, `${site}effects/${effect.id}.md`));
          await fs.writeFile(`${file}.d.ts`, declarations(effect));
          await fs.writeFile(`${file}.md`, effectGuide(effect, leadColor(effect), await lightPicture(effect, lightLook(effect)), site));
        })
      );
      await fs.writeFile(path.join(outDir, 'llms.txt'), catalog(effects, site));
      config.logger.info(`agent files: llms.txt and ${effects.length} effect guides`);
    },
  };
}
