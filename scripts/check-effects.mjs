// Plays every effect in headless Chrome and fails if one is broken.
//
//   npm run check:effects                      # all of them
//   npm run check:effects -- nebula wave-dots  # only some
//   npm run check:effects -- --verbose         # also how much of the canvas each one covers
//
// For the default look, every preset and the copy-ready snippet it checks that nothing
// throws and that something is drawn; for the first two also that the picture moves and
// that the effect stops when cleaned up. It does not judge how an effect looks.
// The checks themselves run in the browser: see check-effects.page.js.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { launchChrome } from './headless-chrome.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TABS = Math.min(4, os.availableParallelism());
const EFFECT_TIMEOUT_MS = 60_000;
const verbose = process.argv.includes('--verbose');
const only = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));

const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer after ${ms / 1000}s`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const evaluate = async (tab, expression) => {
  const { result, exceptionDetails } = await tab.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
};

const started = Date.now();
const server = await createServer({
  root,
  cacheDir: path.join(root, 'node_modules/.vite-check'),
  server: { host: '127.0.0.1', port: 5190, hmr: false },
  appType: 'custom',
  logLevel: 'error',
});
server.middlewares.use('/check', (_request, response) => {
  response.setHeader('content-type', 'text/html');
  response.end('<!doctype html><body><script type="module" src="/scripts/check-effects.page.js"></script></body>');
});

let chrome;
let failed = 0;
let runs = 0;
try {
  await server.listen();
  const { backgrounds } = await server.ssrLoadModule('/src/backgrounds/index.ts');
  const ids = backgrounds.map((bg) => bg.id);
  const unknown = only.filter((id) => !ids.includes(id));
  if (unknown.length) throw new Error(`No such effect: ${unknown.join(', ')}`);
  const queue = only.length ? [...only] : [...ids];
  const total = queue.length;

  chrome = await launchChrome();
  const openTab = async () => {
    const tab = await chrome.newTab();
    await tab.send('Page.navigate', { url: `http://127.0.0.1:${server.httpServer.address().port}/check` });
    await withTimeout(
      evaluate(tab, 'new Promise((r) => { const check = () => (window.checkEffect ? r() : setTimeout(check, 50)); check(); })'),
      EFFECT_TIMEOUT_MS
    );
    return tab;
  };
  const work = async () => {
    let tab = await openTab();
    while (queue.length) {
      const id = queue.shift();
      let results;
      try {
        results = await withTimeout(evaluate(tab, `window.checkEffect(${JSON.stringify(id)})`), EFFECT_TIMEOUT_MS);
      } catch (error) {
        results = [{ name: 'run', problems: [error.message] }];
        // The tab may be stuck in the effect's loop, so go on in a new one.
        if (queue.length) tab = await openTab();
      }
      runs += results.length;
      const broken = results.filter((result) => result.problems.length);
      if (broken.length) failed += 1;
      console.log(`${broken.length ? 'FAIL' : 'ok  '} ${id}`);
      for (const { name, problems } of broken) for (const problem of problems) console.log(`       ${name}: ${problem}`);
      if (verbose) console.log(`       drawn: ${results.filter((r) => r.drawn != null).map((r) => `${r.name} ${(r.drawn * 100).toFixed(2)}%`).join(', ')}`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(TABS, total) }, work));
  console.log(`\n${total - failed} of ${total} effects passed (${runs} checks, ${((Date.now() - started) / 1000).toFixed(1)}s)`);
} finally {
  await chrome?.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
