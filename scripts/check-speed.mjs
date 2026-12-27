// Times the drawing of every effect in headless Chrome and fails if one is so slow that it
// would drag down the pages it is on.
//
//   npm run check:speed                      # all of them, slowest first
//   npm run check:speed -- nebula wave-dots  # only some
//
// Costs are in units of a fixed piece of canvas work timed right beside each effect, and
// everything is drawn in memory rather than on the graphics card. That makes a fast laptop
// and a small CI machine give about the same numbers. They are for comparing effects: on a
// real page, with a graphics card, most are far cheaper.
// The measuring itself runs in the browser: see check-speed.page.js.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { launchChrome } from './headless-chrome.mjs';

/**
 * The most a frame may cost. When this was set the slowest look, Silk Waves in Deep Sea, cost 10.
 * Branch Lines cost 77 while it blurred a shadow per line, and halved the gallery's frame rate.
 */
const LIMIT = 20;
const TABS = 2;
const EFFECT_TIMEOUT_MS = 120_000;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);

const evaluate = async (tab, expression) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer after ${EFFECT_TIMEOUT_MS / 1000}s`)), EFFECT_TIMEOUT_MS);
  });
  const reply = tab.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  const { result, exceptionDetails } = await Promise.race([reply, timeout]).finally(() => clearTimeout(timer));
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
};

const started = Date.now();
const server = await createServer({
  root,
  cacheDir: path.join(root, 'node_modules/.vite-speed'),
  server: { host: '127.0.0.1', port: 5191, hmr: false },
  appType: 'custom',
  logLevel: 'error',
});
server.middlewares.use('/check', (_request, response) => {
  response.setHeader('content-type', 'text/html');
  response.end('<!doctype html><body><script type="module" src="/scripts/check-speed.page.js"></script></body>');
});

let chrome;
const measured = [];
const errors = [];
try {
  await server.listen();
  const { backgrounds } = await server.ssrLoadModule('/src/backgrounds/index.ts');
  const ids = backgrounds.map((bg) => bg.id);
  const unknown = only.filter((id) => !ids.includes(id));
  if (unknown.length) throw new Error(`No such effect: ${unknown.join(', ')}`);
  const queue = only.length ? [...only] : [...ids];

  chrome = await launchChrome();
  const openTab = async () => {
    const tab = await chrome.newTab();
    await tab.send('Page.navigate', { url: `http://127.0.0.1:${server.httpServer.address().port}/check` });
    await evaluate(tab, 'new Promise((r) => { const check = () => (window.checkSpeed ? r() : setTimeout(check, 50)); check(); })');
    return tab;
  };
  const work = async () => {
    let tab = await openTab();
    while (queue.length) {
      const id = queue.shift();
      try {
        const looks = await evaluate(tab, `window.checkSpeed(${JSON.stringify(id)})`);
        const slowest = looks.reduce((a, b) => (b.cost > a.cost ? b : a));
        measured.push({ id, ...slowest });
      } catch (error) {
        errors.push(`${id}: ${error.message}`);
        // The tab may be stuck in the effect's loop, so go on in a new one.
        if (queue.length) tab = await openTab();
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(TABS, queue.length) }, work));
} finally {
  await chrome?.close();
  await server.close();
}

const slow = measured.filter(({ cost }) => cost > LIMIT);
for (const { id, name, cost } of measured.sort((a, b) => b.cost - a.cost)) {
  console.log(`${cost > LIMIT ? 'SLOW' : 'ok  '} ${cost.toFixed(1).padStart(5)}  ${id}${name === 'default' ? '' : ` (${name})`}`);
}
for (const error of errors) console.log(`FAIL ${error}`);
if (slow.length) {
  console.log(`\nThe limit is ${LIMIT}. Usual causes: shadowBlur or filter on many shapes, a new gradient for every particle, or too many of them.`);
}
console.log(`\n${measured.length - slow.length} of ${measured.length + errors.length} effects are fast enough (${((Date.now() - started) / 1000).toFixed(1)}s)`);
process.exit(slow.length || errors.length ? 1 : 0);
