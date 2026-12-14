import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer, type Plugin, type ResolvedConfig } from 'vite';

interface EffectMeta {
  id: string;
  name: string;
  description: string;
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface ShareImage {
  url: string;
  alt: string;
}

/** Share images from public/og (made by `npm run og`): 1200x630. */
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

/** Puts the page's own title, description and share tags into the built index.html. */
const withMeta = (html: string, title: string, description: string, url?: string, image?: ShareImage) => {
  const tags = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="CanvasHub" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
    ...(image
      ? [
          `<meta property="og:image" content="${image.url}" />`,
          `<meta property="og:image:width" content="${OG_WIDTH}" />`,
          `<meta property="og:image:height" content="${OG_HEIGHT}" />`,
          `<meta property="og:image:alt" content="${escapeHtml(image.alt)}" />`,
          `<meta name="twitter:image" content="${image.url}" />`,
        ]
      : []),
    ...(url ? [`<meta property="og:url" content="${url}" />`, `<link rel="canonical" href="${url}" />`] : []),
  ];
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/\n\s*<\/head>/, `\n    ${tags.join('\n    ')}\n  </head>`);
};

/**
 * Static hosts like GitHub Pages have no SPA rewrites, so a deep link such as /bg/<id>
 * would be answered by 404.html with a 404 status. After the build this writes a real
 * bg/<id>.html per effect with its own title and share tags (GitHub Pages serves /bg/<id>
 * from it without a redirect), a 404.html fallback for anything else and, when SITE_URL
 * is set, a sitemap.
 */
export function routePages(): Plugin {
  let config: ResolvedConfig;

  return {
    name: 'canvashub-route-pages',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const outDir = path.resolve(config.root, config.build.outDir);
      const template = await fs.readFile(path.join(outDir, 'index.html'), 'utf8');

      // Load the effect registry through Vite so it reads the same TypeScript sources.
      const server = await createServer({
        configFile: false,
        root: config.root,
        logLevel: 'silent',
        server: { middlewareMode: true, hmr: false },
        appType: 'custom',
      });
      let effects: EffectMeta[];
      try {
        const registry = await server.ssrLoadModule('/src/backgrounds/index.ts');
        effects = (registry.backgrounds as EffectMeta[]).map(({ id, name, description }) => ({ id, name, description }));
      } finally {
        await server.close();
      }

      const siteUrl = process.env.SITE_URL?.replace(/\/?$/, '/');
      const homeTitle = 'CanvasHub - Beautiful Canvas Backgrounds';
      const homeDescription = `${effects.length} interactive canvas backgrounds for websites. Tune each one live and copy a standalone HTML/JS snippet.`;

      // Share images need absolute URLs, so they are only linked when SITE_URL is known.
      const shareImage = async (name: string, alt: string): Promise<ShareImage | undefined> => {
        if (!siteUrl) return undefined;
        const exists = await fs
          .access(path.join(outDir, 'og', `${name}.jpg`))
          .then(() => true)
          .catch(() => false);
        if (exists) return { url: `${siteUrl}og/${name}.jpg`, alt };
        config.logger.warn(`route pages: no og/${name}.jpg, run \`npm run og -- ${name}\``);
        return undefined;
      };
      const homeImage = await shareImage('home', 'CanvasHub: an aurora background behind the CanvasHub wordmark');

      await fs.writeFile(path.join(outDir, 'index.html'), withMeta(template, homeTitle, homeDescription, siteUrl, homeImage));
      await fs.writeFile(path.join(outDir, '404.html'), withMeta(template, homeTitle, homeDescription, undefined, homeImage));

      await fs.mkdir(path.join(outDir, 'bg'), { recursive: true });
      for (const effect of effects) {
        const title = `${effect.name} - CanvasHub`;
        const url = siteUrl ? `${siteUrl}bg/${effect.id}` : undefined;
        const image = (await shareImage(effect.id, `The ${effect.name} background effect`)) ?? homeImage;
        await fs.writeFile(path.join(outDir, 'bg', `${effect.id}.html`), withMeta(template, title, effect.description, url, image));
      }

      if (siteUrl) {
        const urls = [siteUrl, ...effects.map((effect) => `${siteUrl}bg/${effect.id}`)];
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((url) => `  <url><loc>${url}</loc></url>`)
          .join('\n')}\n</urlset>\n`;
        await fs.writeFile(path.join(outDir, 'sitemap.xml'), sitemap);
      }

      config.logger.info(`route pages: ${effects.length} effect pages${siteUrl ? ' + sitemap' : ''}`);
    },
  };
}
