import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer, type Plugin, type ResolvedConfig } from 'vite';

interface EffectMeta {
  id: string;
  name: string;
  description: string;
  category: string;
  interaction: string;
  cost: string;
  presets: string[];
}

/** The parts of src/ read below; its own types need DOM and JSX settings this config lacks. */
type RegistryEffect = Omit<EffectMeta, 'presets'> & { presets?: { name: string }[] };
type EnglishLabels = { en: Record<string, string> };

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

const ROOT = '<div id="root"></div>';

/**
 * Puts readable content into #root for crawlers and visitors without scripts. React clears
 * it on mount, and the .static-page styles keep it hidden for the first second, so it does
 * not flash during a normal load.
 */
const withBody = (html: string, body: string) => {
  if (!html.includes(ROOT)) throw new Error(`route pages: ${ROOT} not found in index.html`);
  return html.replace(ROOT, () => `<div id="root"><div class="static-page"><div>\n${body}\n</div></div></div>`);
};

const effectList = (effects: EffectMeta[], base: string) =>
  `<ul>\n${effects
    .map(
      (effect) =>
        `<li><a href="${base}bg/${effect.id}">${escapeHtml(effect.name)}</a><p>${escapeHtml(effect.description)}</p></li>`
    )
    .join('\n')}\n</ul>`;

const homeBody = (effects: EffectMeta[], description: string, base: string) => {
  const categories = [...new Set(effects.map((effect) => effect.category))];
  return [
    '<h1 class="display-title">CanvasHub</h1>',
    `<p>${escapeHtml(description)}</p>`,
    ...categories.map(
      (category) =>
        `<h2>${escapeHtml(category)}</h2>\n${effectList(
          effects.filter((effect) => effect.category === category),
          base
        )}`
    ),
  ].join('\n');
};

const effectBody = (effect: EffectMeta, effects: EffectMeta[], base: string) => {
  const related = effects.filter((other) => other.category === effect.category && other.id !== effect.id);
  return [
    `<p><a href="${base}">All CanvasHub effects</a></p>`,
    `<h1 class="display-title">${escapeHtml(effect.name)}</h1>`,
    `<p>${escapeHtml(effect.description)}</p>`,
    '<dl>',
    `<dt>Category</dt><dd>${escapeHtml(effect.category)}</dd>`,
    `<dt>Interaction</dt><dd>${escapeHtml(effect.interaction)}</dd>`,
    `<dt>Performance cost</dt><dd>${escapeHtml(effect.cost)}</dd>`,
    ...(effect.presets.length ? [`<dt>Presets</dt><dd>${escapeHtml(effect.presets.join(', '))}</dd>`] : []),
    '</dl>',
    ...(related.length ? [`<h2>More ${escapeHtml(effect.category.toLowerCase())} effects</h2>`, effectList(related, base)] : []),
  ].join('\n');
};

/**
 * Static hosts like GitHub Pages have no SPA rewrites, so a deep link such as /bg/<id>
 * would be answered by 404.html with a 404 status. After the build this writes a real
 * bg/<id>.html per effect with its own title, share tags and static text (GitHub Pages serves /bg/<id>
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
        const { categoryLabels, interactionLabels, costLabels } = (await server.ssrLoadModule('/src/i18n.ts')) as Record<string, EnglishLabels>;
        effects = (registry.backgrounds as RegistryEffect[]).map((bg) => ({
          id: bg.id,
          name: bg.name,
          description: bg.description,
          category: categoryLabels.en[bg.category],
          interaction: interactionLabels.en[bg.interaction],
          cost: costLabels.en[bg.cost],
          presets: (bg.presets ?? []).map((preset) => preset.name),
        }));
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

      await fs.writeFile(path.join(outDir, 'index.html'), withBody(withMeta(template, homeTitle, homeDescription, siteUrl, homeImage), homeBody(effects, homeDescription, config.base)));
      await fs.writeFile(path.join(outDir, '404.html'), withMeta(template, homeTitle, homeDescription, undefined, homeImage));

      await fs.mkdir(path.join(outDir, 'bg'), { recursive: true });
      for (const effect of effects) {
        const title = `${effect.name} - CanvasHub`;
        const url = siteUrl ? `${siteUrl}bg/${effect.id}` : undefined;
        const image = (await shareImage(effect.id, `The ${effect.name} background effect`)) ?? homeImage;
        const page = withBody(withMeta(template, title, effect.description, url, image), effectBody(effect, effects, config.base));
        await fs.writeFile(path.join(outDir, 'bg', `${effect.id}.html`), page);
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
