import path from 'node:path';
import { rolldown } from 'rolldown';
import type { Plugin } from 'vite';

const QUERY = '?standalone';
const ENTRY_ID = '\0canvashub-standalone-entry';

/**
 * `import code from './render.ts?standalone'` gives the effect's own render code,
 * bundled with its runtime helpers into one readable IIFE string, so the copy-ready
 * snippet runs exactly the code the live preview runs.
 *
 * The IIFE defines a global `CanvasHub` with `mount(canvas, config)`.
 */
export function standaloneEffect(): Plugin {
  const hostPath = path.resolve(__dirname, '../src/runtime/standalone.ts');
  /** source file -> `?standalone` module ids bundled from it, for dev invalidation */
  const dependents = new Map<string, Set<string>>();

  return {
    name: 'canvashub:standalone-effect',
    enforce: 'pre',

    async load(id) {
      if (!id.endsWith(QUERY)) return null;
      const renderPath = id.slice(0, -QUERY.length);

      const entry = [
        `import { render } from ${JSON.stringify(renderPath)};`,
        `import { mountFullscreen } from ${JSON.stringify(hostPath)};`,
        'export const mount = (canvas, config) => mountFullscreen(canvas, render, config);',
      ].join('\n');

      const bundle = await rolldown({
        input: ENTRY_ID,
        logLevel: 'silent',
        plugins: [
          {
            name: 'canvashub:standalone-entry',
            resolveId: (source) => (source === ENTRY_ID ? ENTRY_ID : null),
            load: (loadId) => (loadId === ENTRY_ID ? entry : null),
          },
        ],
      });

      try {
        const { output } = await bundle.generate({
          format: 'iife',
          name: 'CanvasHub',
          minify: false,
          generatedCode: { symbols: false },
        });
        const chunk = output[0];
        for (const moduleId of chunk.moduleIds) {
          if (moduleId.startsWith('\0')) continue;
          this.addWatchFile(moduleId);
          if (!dependents.has(moduleId)) dependents.set(moduleId, new Set());
          dependents.get(moduleId)!.add(id);
        }
        const code = chunk.code
          .replace(/^\/\/#(end)?region.*\n/gm, '')
          .replace(/\n{3,}/g, '\n\n');
        return `export default ${JSON.stringify(code)};`;
      } finally {
        await bundle.close();
      }
    },

    // Vite does not know the bundled string depends on render.ts and the runtime files,
    // so re-bundle it when any of them changes.
    hotUpdate({ file, modules }) {
      const ids = dependents.get(file);
      if (!ids) return;
      const graph = this.environment.moduleGraph;
      const stale = [...ids].flatMap((standaloneId) => {
        const mod = graph.getModuleById(standaloneId);
        return mod ? [mod] : [];
      });
      for (const mod of stale) graph.invalidateModule(mod);
      return [...modules, ...stale];
    },
  };
}
