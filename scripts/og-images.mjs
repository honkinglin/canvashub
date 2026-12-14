// Renders the share images (og:image) into public/og/: one per effect plus home.jpg.
//
//   npm run og               # all of them
//   npm run og -- aurora-veil # only some
//
// Each image is the effect's own copy-ready snippet, played for a few seconds in headless
// Chrome with its name set on top. Needs Google Chrome; set CHROME_PATH if it is elsewhere.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/og');
const WIDTH = 1200;
const HEIGHT = 630;
const PLAY_MS = 2600;
const HOME_EFFECT = 'aurora-veil';
/** Where the defaults would give a poor still: a longer run, no simulated pointer or a few config changes. */
const OVERRIDES = {
  'classic-fireworks': { playMs: 3000, clickEvery: 250, config: { particleCount: 80 } },
  'wave-dots': { pointer: false, config: { maxScale: 80 } },
};
const chromePath =
  process.env.CHROME_PATH ||
  {
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  }[process.platform] ||
  'google-chrome';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isDark = (hex) => {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.55;
};

const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The site's display face, inlined so the page needs nothing from disk or network.
const fontFile = path.join(
  root,
  'node_modules/@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2'
);
const fontUrl = `data:font/woff2;base64,${fs.readFileSync(fontFile).toString('base64')}`;

/** The text laid over the effect: the wordmark small and the effect name large, or the hero for home. */
const overlay = ({ title, kicker, dark }) => {
  const ink = dark ? '#ffffff' : '#000000';
  const scrim = dark ? '0, 0, 0' : '255, 255, 255';
  return `
<style>
  @font-face { font-family: 'Display'; src: url(${fontUrl}) format('woff2'); font-weight: 100 900; }
  .og-scrim { position: fixed; inset: 45% 0 0 0; background: linear-gradient(to top, rgba(${scrim}, 0.78), rgba(${scrim}, 0)); pointer-events: none; }
  .og-text { position: fixed; left: 64px; right: 64px; bottom: 52px; color: ${ink}; font-family: 'Display', sans-serif; pointer-events: none; }
  .og-kicker { font-size: 38px; font-weight: 700; letter-spacing: 0.02em; opacity: 0.85; margin-bottom: 14px; }
  .og-title { font-size: 150px; font-weight: 800; line-height: 0.86; text-transform: uppercase; white-space: nowrap; }
</style>
<div class="og-scrim"></div>
<div class="og-text">
  <div class="og-kicker">${escapeHtml(kicker)}</div>
  <div class="og-title">${title}</div>
</div>
<script>
  // Shrink long names until they fit on one line.
  document.fonts.ready.then(() => {
    const el = document.querySelector('.og-title');
    let size = 150;
    while (el.scrollWidth > el.clientWidth && size > 60) el.style.fontSize = (size -= 4) + 'px';
    window.__ogReady = true;
  });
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
const only = process.argv.slice(2);
const jobs = [];
for (const bg of backgrounds) {
  if (only.length && !only.includes(bg.id) && !(only.includes('home') && bg.id === HOME_EFFECT)) continue;
  const html = (await bg.loadCodegen())({ ...bg.defaultConfig, ...OVERRIDES[bg.id]?.config });
  const dark = isDark(bg.defaultConfig.backgroundColor ?? '#000000');
  if (!only.length || only.includes(bg.id)) {
    jobs.push({ file: `${bg.id}.jpg`, bg, html: html.replace('</body>', `${overlay({ title: escapeHtml(bg.name), kicker: 'CanvasHub', dark })}\n</body>`) });
  }
  if (bg.id === HOME_EFFECT && (!only.length || only.includes('home'))) {
    const kicker = `${backgrounds.length} moving backgrounds for your website`;
    jobs.push({ file: 'home.jpg', bg, html: html.replace('</body>', `${overlay({ title: 'CanvasHub', kicker, dark })}\n</body>`) });
  }
}
await server.close();

// --- Headless Chrome over the DevTools protocol --------------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'canvashub-og-'));
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(chromePath, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank']);
let target;
for (let i = 0; i < 75 && !target; i++) {
  await sleep(200);
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  } catch {
    // not up yet
  }
}
if (!target) throw new Error(`Chrome did not start (${chromePath}); set CHROME_PATH`);
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve) => (ws.onopen = resolve));
let nextId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    pending.get(message.id)(message.result ?? message.error);
    pending.delete(message.id);
  }
};
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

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
fs.mkdirSync(outDir, { recursive: true });
const pageDir = fs.mkdtempSync(path.join(os.tmpdir(), 'canvashub-og-pages-'));
try {
  for (const job of jobs) {
    const pageFile = path.join(pageDir, job.file.replace(/\.jpg$/, '.html'));
    fs.writeFileSync(pageFile, job.html);
    await send('Page.navigate', { url: `file://${pageFile}` });
    const options = OVERRIDES[job.bg.id] ?? {};
    const interaction = options.pointer === false ? 'none' : job.bg.interaction;
    for (let elapsed = 0; elapsed < (options.playMs ?? PLAY_MS); elapsed += 100) {
      await interact(interaction, elapsed, options);
      await sleep(100);
    }
    await send('Runtime.evaluate', {
      expression: 'new Promise((r) => { const check = () => (window.__ogReady ? r() : setTimeout(check, 50)); check(); })',
      awaitPromise: true,
    });
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    fs.writeFileSync(path.join(outDir, job.file), Buffer.from(data, 'base64'));
    console.log(`og/${job.file}`);
  }
} finally {
  ws.close();
  chrome.kill();
  fs.rmSync(pageDir, { recursive: true, force: true });
  // Chrome may still be writing its profile while it exits.
  await sleep(300);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
