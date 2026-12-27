// Checks the built site for accessibility problems: an axe-core scan of the main pages in both
// languages, themes and screen sizes, then the keyboard paths a scan cannot judge.
//
//   npm run check:a11y
//
// axe cannot judge text drawn over a moving effect, so look at that by eye. Needs Google
// Chrome; set CHROME_PATH if it is elsewhere.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';
import { launchChrome, sleep } from './headless-chrome.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const axeSource = fs.readFileSync(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const PAGES = ['', 'zh/', 'bg/retro-horizon', 'zh/bg/glitch-text', 'bg/flow-triangles', 'bg/no-such-effect'];
const SIZES = [
  [1280, 800],
  [390, 780],
];

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'canvashub-a11y-'));
await build({ root, logLevel: 'error', build: { outDir, emptyOutDir: true } });
const server = await preview({ root, logLevel: 'error', build: { outDir }, preview: { port: 4610 } });
const origin = server.resolvedUrls.local[0];
const chrome = await launchChrome();

let checks = 0;
const problems = new Map();
const report = (problem, where) => problems.set(problem, [...(problems.get(problem) ?? []), where]);

const openTab = async (theme, [width, height]) => {
  const { send } = await chrome.newTab();
  await send('Page.enable');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
  // Tabs share storage, so the theme is answered per tab. Colors must not be read mid-transition.
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `{
      const getItem = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key) { return key === 'canvashub-theme' ? '${theme}' : getItem.call(this, key); };
      document.addEventListener('DOMContentLoaded', () => {
        const style = document.createElement('style');
        style.textContent = '* { transition: none !important; }';
        document.head.append(style);
      });
    }`,
  });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const until = async (expression) => {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression).catch(() => false)) return;
      await sleep(100);
    }
    throw new Error(`Timed out waiting for ${expression}`);
  };
  const open = async (page) => {
    await send('Page.navigate', { url: origin + page });
    await until(`document.readyState === 'complete' && !!document.querySelector('main h1')`);
    await sleep(600);
  };
  const press = async (key, times = 1) => {
    const code = { Tab: 9, Enter: 13, End: 35, ArrowLeft: 37, ArrowRight: 39 }[key];
    for (let i = 0; i < times; i++) {
      const event = { key, code: key, windowsVirtualKeyCode: code };
      await send('Input.dispatchKeyEvent', { type: 'keyDown', ...event, ...(key === 'Enter' ? { text: '\r' } : {}) });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
    }
    await sleep(350);
  };
  return { evaluate, open, press, until };
};

const scan = async (theme, size) => {
  const { evaluate, open } = await openTab(theme, size);
  for (const page of PAGES) {
    await open(page);
    const tabs = await evaluate(`document.querySelectorAll('[role="tab"]').length`);
    for (let tab = 0; tab < Math.max(1, tabs); tab++) {
      if (tab) {
        await evaluate(`document.querySelectorAll('[role="tab"]')[${tab}].click()`);
        await sleep(700);
      }
      await evaluate(`${axeSource}; 0`);
      const violations = await evaluate(
        `axe.run(document, { runOnly: ${JSON.stringify(RULES)} }).then((r) => r.violations.flatMap((v) => v.nodes.map((n) => [v.id, n.target.join(' '), n.failureSummary.split('\\n')[1]?.trim()].join(' | '))))`
      );
      checks++;
      for (const violation of violations) report(violation, `${theme} ${size[0]}px /${page}${tab ? ` tab ${tab + 1}` : ''}`);
    }
  }
};

const keyboard = async () => {
  const { evaluate, open, press, until } = await openTab('light', SIZES[0]);
  const expect = async (name, expression) => {
    checks++;
    if (!(await evaluate(expression))) {
      const focused = await evaluate(`document.activeElement.outerHTML.slice(0, 160)`);
      report(`keyboard: ${name}`, `focus is on ${focused}`);
    }
  };
  const focus = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).focus()`);

  await open('');
  await press('Tab');
  await expect('the first stop is a visible skip link', `document.activeElement.textContent === 'Skip to effects' && document.activeElement.offsetWidth > 60`);
  await press('Enter');
  await expect('the skip link moves focus to the effects', `document.activeElement.id === 'effects'`);
  await focus('button[aria-label="Pause animations"]');
  await press('Enter');
  await expect('animations can be paused', `document.activeElement.ariaLabel === 'Play animations'`);
  await press('Enter');
  await expect('and played again', `document.activeElement.ariaLabel === 'Pause animations'`);
  await focus('main li a[href*="/bg/"]');
  await press('Enter');
  await until(`!!document.querySelector('[role="tab"]')`);
  await sleep(500);
  await expect('opening an effect moves focus to it', `document.activeElement.tagName === 'MAIN'`);
  await expect('and announces its title', `[...document.querySelectorAll('[aria-live]')].some((e) => e.textContent === document.title)`);

  await open('bg/retro-horizon');
  await focus('nav a[aria-label^="Next"]');
  await press('Enter', 1);
  await sleep(400);
  await expect('the pager keeps focus from one effect to the next', `!location.pathname.endsWith('retro-horizon') && document.activeElement.ariaLabel?.startsWith('Next')`);
  await evaluate(`[...document.querySelectorAll('aside button')].find((e) => e.textContent === 'Similar').focus()`);
  await press('Enter');
  await expect('the Similar button moves focus to the similar effects', `!!document.activeElement.closest('section[aria-labelledby="similar-effects"]')`);
  const address = await evaluate('location.pathname');
  await focus('[role="tab"]');
  await press('ArrowRight');
  await expect('arrow keys move between tabs', `document.activeElement.id === 'tab-code' && document.activeElement.ariaSelected === 'true'`);
  await press('End');
  await expect('End goes to the last tab', `document.activeElement.id === 'tab-export'`);
  await expect('without switching the effect', `location.pathname === ${JSON.stringify(address)}`);
  await focus('aside button[aria-label^="Hide"]');
  await press('Enter');
  await expect('closing the panel moves focus to the button that opens it', `!document.querySelector('aside') && document.activeElement.tagName === 'BUTTON'`);
  await press('Enter');
  await expect('and back', `!!document.activeElement.closest('aside')`);
};

try {
  await Promise.all([...['dark', 'light'].flatMap((theme) => SIZES.map((size) => scan(theme, size))), keyboard()]);
} finally {
  await chrome.close();
  await server.close();
  fs.rmSync(outDir, { recursive: true, force: true });
}

for (const [problem, where] of problems) console.log(`FAIL ${problem}\n     ${[...new Set(where)].slice(0, 3).join('; ')}`);
console.log(problems.size ? `${problems.size} problems in ${checks} checks` : `All ${checks} accessibility checks passed`);
process.exit(problems.size ? 1 : 0);
