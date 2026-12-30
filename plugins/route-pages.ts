import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer, type Plugin, type ResolvedConfig, type Rolldown } from 'vite';

interface EffectMeta {
  id: string;
  name: string;
  description: string;
  category: string;
  interaction: string;
  cost: string;
  presets: string[];
  /** Ids of the effects the page links to as similar (src/backgrounds/similar.ts). */
  similar: string[];
}

type Language = 'en' | 'zh';

/** The parts of src/ read below; its own types need DOM and JSX settings this config lacks. */
type RegistryEffect = Omit<EffectMeta, 'presets' | 'similar'> & { presets?: { name: string }[] };
type Labels = Record<Language, Record<string, string>>;
interface I18n {
  localeText: Labels;
  categoryLabels: Labels;
  interactionLabels: Labels;
  costLabels: Labels;
  getBackgroundLocalized: (language: Language, id: string, name: string, description: string) => { name: string; description: string };
  getPresetNameLocalized: (language: Language, name: string) => string;
}

/** Where each language lives under the site root (src/lib/locale.ts has the same rule) and the wording only static pages use. */
const LOCALES = {
  en: {
    prefix: '',
    htmlLang: 'en',
    ogLocale: 'en_US',
    ownName: 'English',
    allEffects: 'All CanvasHub effects',
    category: 'Category',
    interaction: 'Interaction',
    cost: 'Performance cost',
    presets: 'Presets',
    listSeparator: ', ',
    similar: 'Similar effects',
    agentGuide: 'Instructions for coding agents',
    more: (category: string) => `More ${category.toLowerCase()} effects`,
    homeImageAlt: 'CanvasHub: an aurora background behind the CanvasHub wordmark',
    imageAlt: (name: string) => `The ${name} background effect`,
  },
  zh: {
    prefix: 'zh/',
    htmlLang: 'zh-CN',
    ogLocale: 'zh_CN',
    ownName: '中文',
    allEffects: 'CanvasHub 全部效果',
    category: '分类',
    interaction: '互动方式',
    cost: '性能开销',
    presets: '预设',
    listSeparator: '、',
    similar: '相似效果',
    agentGuide: '给 AI 编程助手的说明',
    more: (category: string) => `更多${category}效果`,
    homeImageAlt: 'CanvasHub：极光背景上的 CanvasHub 字标',
    imageAlt: (name: string) => `${name}背景效果`,
  },
};
type Locale = (typeof LOCALES)[Language];
const LANGUAGES: Language[] = ['en', 'zh'];

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface ShareImage {
  url: string;
  alt: string;
}

/** Share images from public/og, Chinese ones in public/og/zh (made by `npm run og`): 1200x630. */
const OG_WIDTH = 1200;
const OG_HEIGHT = 630;

interface PageMeta {
  language: Language;
  title: string;
  description: string;
  /** Address of the same content written for coding agents (plugins/agent-files.ts). */
  agentGuide?: { href: string; type: string };
  /** The page's address below the language prefix, '' for home; left out for the 404 page. */
  page?: string;
  siteUrl?: string;
  image?: ShareImage;
}

/** Puts the page's own language, title, description and share tags into the built index.html. */
const withMeta = (html: string, { language, title, description, page, siteUrl, image, agentGuide }: PageMeta) => {
  const locale = LOCALES[language];
  const urlIn = (target: Language) => `${siteUrl}${LOCALES[target].prefix}${page}`;
  const url = siteUrl && page !== undefined ? urlIn(language) : undefined;
  const tags = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    ...(agentGuide ? [`<link rel="alternate" type="${agentGuide.type}" href="${agentGuide.href}" />`] : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="CanvasHub" />`,
    `<meta property="og:locale" content="${locale.ogLocale}" />`,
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
    ...(url
      ? [
          `<meta property="og:url" content="${url}" />`,
          `<link rel="canonical" href="${url}" />`,
          ...LANGUAGES.map((target) => `<link rel="alternate" hreflang="${target}" href="${urlIn(target)}" />`),
          `<link rel="alternate" hreflang="x-default" href="${urlIn('en')}" />`,
        ]
      : []),
  ];
  return html
    .replace(/<html lang="[^"]*"/, `<html lang="${locale.htmlLang}"`)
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

/** A link to the same page in the other language. */
const otherLanguage = (language: Language, page: string, base: string) => {
  const other = LANGUAGES.find((target) => target !== language)!;
  const { prefix, htmlLang, ownName } = LOCALES[other];
  return `<p><a href="${base}${prefix}${page}" hreflang="${other}" lang="${htmlLang}">${ownName}</a></p>`;
};

/** Agents that read this page without running it find their own version here. */
const agentLink = (text: Locale, href: string) => `<p><a href="${href}">${text.agentGuide}</a></p>`;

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

const effectBody = (effect: EffectMeta, effects: EffectMeta[], base: string, text: Locale) => {
  const similar = effect.similar.flatMap((id) => effects.find((other) => other.id === id) ?? []);
  const related = effects.filter((other) => other.category === effect.category && other.id !== effect.id && !similar.includes(other));
  return [
    `<p><a href="${base}">${text.allEffects}</a></p>`,
    `<h1 class="display-title">${escapeHtml(effect.name)}</h1>`,
    `<p>${escapeHtml(effect.description)}</p>`,
    '<dl>',
    `<dt>${text.category}</dt><dd>${escapeHtml(effect.category)}</dd>`,
    `<dt>${text.interaction}</dt><dd>${escapeHtml(effect.interaction)}</dd>`,
    `<dt>${text.cost}</dt><dd>${escapeHtml(effect.cost)}</dd>`,
    ...(effect.presets.length ? [`<dt>${text.presets}</dt><dd>${escapeHtml(effect.presets.join(text.listSeparator))}</dd>`] : []),
    '</dl>',
    ...(similar.length ? [`<h2>${text.similar}</h2>`, effectList(similar, base)] : []),
    ...(related.length ? [`<h2>${escapeHtml(text.more(effect.category))}</h2>`, effectList(related, base)] : []),
  ].join('\n');
};

/** Tells the browser to fetch these scripts right away instead of when the main script asks for them. */
const withPreloads = (html: string, files: string[], base: string) => {
  const links = files.map((file) => `    <link rel="modulepreload" crossorigin href="${base}${file}">\n`).join('');
  return html.replace(/ *<\/head>/, () => `${links}  </head>`);
};

/** The script that `import()` of a source file loads, with the scripts it needs in turn, minus those every page has. */
const lazyFiles = (bundle: Rolldown.OutputBundle, source: string) => {
  const chunks = Object.values(bundle).filter((item) => item.type === 'chunk');
  const collect = (chunk: Rolldown.OutputChunk, seen = new Set<string>()) => {
    if (seen.has(chunk.fileName)) return seen;
    seen.add(chunk.fileName);
    for (const file of chunk.imports) {
      const imported = bundle[file];
      if (imported?.type === 'chunk') collect(imported, seen);
    }
    return seen;
  };
  const entry = chunks.find((chunk) => chunk.isEntry);
  const target = chunks.find((chunk) => chunk.facadeModuleId === source);
  if (!entry || !target) throw new Error(`route pages: no script of its own for ${source}`);
  const always = collect(entry);
  return [...collect(target)].filter((file) => !always.has(file));
};

/**
 * Static hosts like GitHub Pages have no SPA rewrites, so a deep link such as /bg/<id>
 * would be answered by 404.html with a 404 status. After the build this writes a real
 * bg/<id>.html per effect with its own title, share tags and static text (GitHub Pages serves /bg/<id>
 * from it without a redirect), the same set in Chinese under zh/, a 404.html fallback for
 * anything else and, when SITE_URL is set, a sitemap.
 */
export function routePages(): Plugin {
  let config: ResolvedConfig;
  let bundle: Rolldown.OutputBundle;

  return {
    name: 'canvashub-route-pages',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    writeBundle(_options, output) {
      bundle = output;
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
      let registry: RegistryEffect[];
      let featuredIds: string[];
      let similarTo: (id: string) => { id: string }[];
      let i18n: I18n;
      try {
        const effectsModule = await server.ssrLoadModule('/src/backgrounds/index.ts');
        registry = effectsModule.backgrounds;
        featuredIds = effectsModule.featuredIds;
        similarTo = effectsModule.getSimilarBackgrounds;
        i18n = (await server.ssrLoadModule('/src/i18n.ts')) as unknown as I18n;
      } finally {
        await server.close();
      }

      // What each page is about to import: its effect's drawing code and, for effects, the page itself.
      const effectsDir = path.join(config.root, 'src/backgrounds');
      const renderFiles = new Map<string, string[]>();
      for (const dir of await fs.readdir(effectsDir)) {
        const source = await fs.readFile(path.join(effectsDir, dir, 'index.ts'), 'utf8').catch(() => '');
        const id = source.match(/id: '([^']+)'/)?.[1];
        if (id) renderFiles.set(id, lazyFiles(bundle, path.join(effectsDir, dir, 'render.ts')));
      }
      const detailFiles = lazyFiles(bundle, path.join(config.root, 'src/pages/DemoDetailPage.tsx'));
      const preloads = (id: string, extra: string[] = []) => {
        const files = renderFiles.get(id);
        if (!files) throw new Error(`route pages: no drawing code found for ${id}`);
        return [...new Set([...extra, ...files])];
      };

      const siteUrl = process.env.SITE_URL?.replace(/\/?$/, '/');

      // Share images need absolute URLs, so they are only linked when SITE_URL is known.
      const imageNames = ['home', ...registry.map((bg) => bg.id)];
      const shareImages = new Set<string>();
      if (siteUrl) {
        for (const name of LANGUAGES.flatMap((language) => imageNames.map((image) => `${LOCALES[language].prefix}${image}`))) {
          const exists = await fs
            .access(path.join(outDir, 'og', `${name}.jpg`))
            .then(() => true)
            .catch(() => false);
          if (exists) shareImages.add(name);
          else config.logger.warn(`route pages: no og/${name}.jpg, run \`npm run og -- ${name.split('/').pop()}\``);
        }
      }
      /** The image in the page's language, or else the English one. */
      const shareImage = (language: Language, name: string, alt: string): ShareImage | undefined => {
        const file = [`${LOCALES[language].prefix}${name}`, name].find((candidate) => shareImages.has(candidate));
        return file ? { url: `${siteUrl}og/${file}.jpg`, alt } : undefined;
      };

      for (const language of LANGUAGES) {
        const locale = LOCALES[language];
        const base = `${config.base}${locale.prefix}`;
        const dir = path.join(outDir, locale.prefix);
        const effects = registry.map((bg): EffectMeta => ({
          id: bg.id,
          ...i18n.getBackgroundLocalized(language, bg.id, bg.name, bg.description),
          category: i18n.categoryLabels[language][bg.category],
          interaction: i18n.interactionLabels[language][bg.interaction],
          cost: i18n.costLabels[language][bg.cost],
          presets: (bg.presets ?? []).map((preset) => i18n.getPresetNameLocalized(language, preset.name)),
          similar: similarTo(bg.id).map((other) => other.id),
        }));
        const title = i18n.localeText[language].siteTitle;
        const description = i18n.localeText[language].siteDescription.replace('{count}', String(effects.length));
        const homeImage = shareImage(language, 'home', locale.homeImageAlt);
        const home: PageMeta = { language, title, description, siteUrl, image: homeImage, agentGuide: { href: `${config.base}llms.txt`, type: 'text/plain' } };

        await fs.mkdir(path.join(dir, 'bg'), { recursive: true });
        await fs.writeFile(
          path.join(dir, 'index.html'),
          withBody(withPreloads(withMeta(template, { ...home, page: '' }), preloads(featuredIds[0]), config.base), `${homeBody(effects, description, base)}\n${agentLink(locale, `${config.base}llms.txt`)}\n${otherLanguage(language, '', config.base)}`)
        );
        if (language === 'en') await fs.writeFile(path.join(outDir, '404.html'), withMeta(template, home));

        for (const effect of effects) {
          const page = `bg/${effect.id}`;
          const meta: PageMeta = {
            language,
            title: `${effect.name} - CanvasHub`,
            description: effect.description,
            page,
            siteUrl,
            image: shareImage(language, effect.id, locale.imageAlt(effect.name)) ?? homeImage,
            agentGuide: { href: `${config.base}effects/${effect.id}.md`, type: 'text/markdown' },
          };
          const body = `${effectBody(effect, effects, base, locale)}\n${agentLink(locale, `${config.base}effects/${effect.id}.md`)}\n${otherLanguage(language, page, config.base)}`;
          await fs.writeFile(path.join(dir, `${page}.html`), withBody(withPreloads(withMeta(template, meta), preloads(effect.id, detailFiles), config.base), body));
        }
      }

      if (siteUrl) {
        const urls = LANGUAGES.flatMap((language) => {
          const root = `${siteUrl}${LOCALES[language].prefix}`;
          return [root, ...registry.map((bg) => `${root}bg/${bg.id}`)];
        });
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((url) => `  <url><loc>${url}</loc></url>`)
          .join('\n')}\n</urlset>\n`;
        await fs.writeFile(path.join(outDir, 'sitemap.xml'), sitemap);
      }

      config.logger.info(`route pages: ${registry.length} effect pages in ${LANGUAGES.length} languages${siteUrl ? ' + sitemap' : ''}`);
    },
  };
}
