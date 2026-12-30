// Renders the share images (og:image): one per effect plus home.jpg, in English into
// public/og/ and in Chinese into public/og/zh/. Effects that are dark by default but have a
// light look also get a picture of that look, smaller and without text, in public/og/light/;
// the guides for coding agents link it.
//
//   npm run og               # all of them
//   npm run og -- aurora-veil # only some
//   npm run og -- --lang=zh   # only one language
//   npm run og -- --light     # only the light looks
//
// Each image is the effect's own copy-ready snippet, played for a few seconds in headless
// Chrome with its name set on top; both languages come from the same run. Chinese is set in
// PingFang SC like the site itself, so make those images on a Mac. Needs Google Chrome; set
// CHROME_PATH if it is elsewhere.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { launchChrome, sleep } from './headless-chrome.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/og');
const WIDTH = 1200;
const HEIGHT = 630;
const PLAY_MS = 2600;
/** The site's own Chinese face (--font-display in src/index.css). */
const ZH_FONT = "'PingFang SC'";
const HOME_EFFECT = 'aurora-veil';
/** Where the defaults would give a poor still: a longer run, no simulated pointer, a few config changes or the picture moved up by `lift` pixels. */
const OVERRIDES = {
  'classic-fireworks': { playMs: 3000, clickEvery: 250, config: { particleCount: 80 } },
  'wave-dots': { pointer: false },
  // One short line, so it stays clear of the title below it.
  'glitch-text': { config: { text: 'SIGNAL', textSize: 0.6 } },
  // Moved up for the same reason: the word is always centered and large.
  'text-flow': { lift: 95 },
};
const isDark = (hex) => {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.55;
};

// The site's display face, inlined so the page needs nothing from disk or network.
const fontFile = path.join(
  root,
  'node_modules/@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2'
);
const fontUrl = `data:font/woff2;base64,${fs.readFileSync(fontFile).toString('base64')}`;

/** The text laid over the effect: the wordmark small and the effect name large, or the hero for home. Filled in by `__ogText`. */
const overlay = (dark) => {
  const ink = dark ? '#ffffff' : '#000000';
  const scrim = dark ? '0, 0, 0' : '255, 255, 255';
  return `
<style>
  @font-face { font-family: 'Display'; src: url(${fontUrl}) format('woff2'); font-weight: 100 900; }
  .og-scrim { position: fixed; inset: 45% 0 0 0; background: linear-gradient(to top, rgba(${scrim}, 0.78), rgba(${scrim}, 0)); pointer-events: none; }
  .og-text { position: fixed; left: 64px; right: 64px; bottom: 52px; color: ${ink}; font-family: 'Display', ${ZH_FONT}, sans-serif; pointer-events: none; }
  .og-kicker { font-size: 38px; font-weight: 700; letter-spacing: 0.02em; opacity: 0.85; margin-bottom: 14px; }
  .og-title { font-weight: 800; line-height: 0.86; text-transform: uppercase; white-space: nowrap; }
  /* Chinese characters fill their whole box, so they need less size and more line. */
  .og-text:lang(zh) .og-title { line-height: 1.05; margin-left: -0.04em; }
</style>
<div class="og-scrim"></div>
<div class="og-text">
  <div class="og-kicker"></div>
  <div class="og-title"></div>
</div>
<script>
  window.__ogText = async ({ lang, kicker, title }) => {
    const box = document.querySelector('.og-text');
    const el = document.querySelector('.og-title');
    box.lang = lang;
    document.querySelector('.og-kicker').textContent = kicker;
    el.textContent = title;
    await document.fonts.ready;
    // Shrink long names until they fit on one line.
    let size = lang === 'zh' ? 132 : 150;
    el.style.fontSize = size + 'px';
    while (el.scrollWidth > el.clientWidth && size > 60) el.style.fontSize = (size -= 4) + 'px';
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  };
</script>`;
};

// --- Effects and their snippets -----------------------------------------------------------
const server = await createServer({
  root,
  cacheDir: path.join(root, 'node_modules/.vite-og'),
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'silent',
});
const { backgrounds } = await server.ssrLoadModule('/src/backgrounds/index.ts');
const { lightLook } = await server.ssrLoadModule('/src/lib/galleryLook.ts');
const { getBackgroundLocalized } = await server.ssrLoadModule('/src/i18n.ts');
const args = process.argv.slice(2);
const only = args.filter((arg) => !arg.startsWith('--'));
const wantedLang = args.find((arg) => arg.startsWith('--lang='))?.slice('--lang='.length);
const LANGS = ['en', 'zh'].filter((lang) => !wantedLang || lang === wantedLang);
if (!LANGS.length) throw new Error(`No such language: ${wantedLang}`);
const lightOnly = args.includes('--light');
const jobs = [];
for (const bg of backgrounds) {
  if (only.length && !only.includes(bg.id) && !(only.includes('home') && bg.id === HOME_EFFECT)) continue;
  const light = lightLook(bg);
  if (light && light !== bg.defaultConfig && !wantedLang && (!only.length || only.includes(bg.id))) {
    jobs.push({ file: `light/${bg.id}.jpg`, bg, html: (await bg.loadCodegen())({ ...light, ...OVERRIDES[bg.id]?.config }) });
  }
  if (lightOnly) continue;
  const html = (await bg.loadCodegen())({ ...bg.defaultConfig, ...OVERRIDES[bg.id]?.config });
  const dark = isDark(bg.defaultConfig.backgroundColor ?? '#000000');
  const { lift } = OVERRIDES[bg.id] ?? {};
  const lifted = lift ? `<style>html, body { background: ${bg.defaultConfig.backgroundColor}; } canvas { transform: translateY(-${lift}px); }</style>` : '';
  const page = html.replace('</body>', () => `${lifted}${overlay(dark)}\n</body>`);
  if (!only.length || only.includes(bg.id)) {
    const titleIn = (lang) => getBackgroundLocalized(lang, bg.id, bg.name, bg.description).name;
    jobs.push({ file: `${bg.id}.jpg`, bg, html: page, text: Object.fromEntries(LANGS.map((lang) => [lang, { kicker: 'CanvasHub', title: titleIn(lang) }])) });
  }
  if (bg.id === HOME_EFFECT && (!only.length || only.includes('home'))) {
    const text = {
      en: { kicker: `${backgrounds.length} moving backgrounds for your website`, title: 'CanvasHub' },
      zh: { kicker: `${backgrounds.length} 个会动的网页背景`, title: 'CanvasHub' },
    };
    jobs.push({ file: 'home.jpg', bg, html: page, text });
  }
}
await server.close();

// --- Headless Chrome over the DevTools protocol --------------------------------------------
const chrome = await launchChrome();
const { send } = await chrome.newTab();

/** Moves or clicks the pointer during playback, so pointer and click effects show what they do. */
const interact = async (interaction, elapsed, { playMs = PLAY_MS, clickEvery = 700 }) => {
  if (interaction === 'hover') {
    const t = elapsed / playMs;
    const x = WIDTH * (0.3 + 0.4 * t);
    const y = HEIGHT * (0.4 + 0.12 * Math.sin(t * Math.PI * 2));
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  } else if (interaction === 'click' && elapsed % clickEvery < 100) {
    const n = Math.floor(elapsed / clickEvery);
    const x = WIDTH * [0.3, 0.7, 0.5, 0.82, 0.18][n % 5];
    const y = HEIGHT * [0.36, 0.3, 0.24, 0.4, 0.42][n % 5];
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
};

await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
for (const dir of ['zh', 'light']) fs.mkdirSync(path.join(outDir, dir), { recursive: true });
const pageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'canvashub-og-pages-'));
try {
  for (const job of jobs) {
    const pageFile = path.join(pageDir, path.basename(job.file, '.jpg') + '.html');
    fs.writeFileSync(pageFile, job.html);
    await send('Page.navigate', { url: `file://${pageFile}` });
    const options = OVERRIDES[job.bg.id] ?? {};
    const interaction = options.pointer === false ? 'none' : job.bg.interaction;
    for (let elapsed = 0; elapsed < (options.playMs ?? PLAY_MS); elapsed += 100) {
      await interact(interaction, elapsed, options);
      await sleep(100);
    }
    if (!job.text) {
      const clip = { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 2 / 3 };
      const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80, clip });
      fs.writeFileSync(path.join(outDir, job.file), Buffer.from(data, 'base64'));
      console.log(`og/${job.file}`);
      continue;
    }
    for (const lang of LANGS) {
      const expression = `window.__ogText(${JSON.stringify({ lang, ...job.text[lang] })})`;
      const { exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true });
      if (exceptionDetails) throw new Error(`${job.file}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`);
      const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
      const file = lang === 'en' ? job.file : `${lang}/${job.file}`;
      fs.writeFileSync(path.join(outDir, file), Buffer.from(data, 'base64'));
      console.log(`og/${file}`);
    }
  }
} finally {
  await chrome.close();
  fs.rmSync(pageDir, { recursive: true, force: true });
}
