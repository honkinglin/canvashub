// A small DevTools-protocol client for headless Chrome, shared by the scripts here.
// Needs Google Chrome; set CHROME_PATH if it is not in the usual place.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const chromePath =
  process.env.CHROME_PATH ||
  {
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  }[process.platform] ||
  'google-chrome';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Connects to one tab. `send` resolves with the reply and rejects if Chrome refuses the call or goes away. */
const connect = async (target) => {
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = () => reject(new Error('Could not connect to Chrome'));
  });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    const call = pending.get(message.id);
    if (!call) return;
    pending.delete(message.id);
    if (message.error) call.reject(new Error(message.error.message));
    else call.resolve(message.result);
  };
  ws.onclose = () => {
    for (const call of pending.values()) call.reject(new Error('Chrome closed the connection'));
    pending.clear();
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  return { send, close: () => ws.close() };
};

export async function launchChrome() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'canvashub-chrome-'));
  const port = 9400 + Math.floor(Math.random() * 400);
  const chrome = spawn(
    chromePath,
    ['--headless=new', '--hide-scrollbars', '--no-first-run', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'],
    { stdio: 'ignore' }
  );
  let failure = null;
  chrome.on('error', (error) => (failure = error));
  chrome.on('exit', (code) => (failure ??= new Error(`exited with code ${code}`)));

  const tabs = [];
  const close = async () => {
    for (const tab of tabs) tab.close();
    chrome.kill();
    // Chrome may still be writing its profile while it exits.
    await sleep(300);
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  };

  const endpoint = `http://127.0.0.1:${port}/json`;
  let ready = false;
  for (let i = 0; i < 100 && !ready && !failure; i++) {
    await sleep(200);
    ready = await fetch(`${endpoint}/version`).then((response) => response.ok, () => false);
  }
  if (!ready) {
    await close();
    throw new Error(`Chrome did not start (${chromePath}${failure ? `: ${failure.message}` : ''}); set CHROME_PATH`);
  }

  const newTab = async () => {
    const response = await fetch(`${endpoint}/new?about:blank`, { method: 'PUT' });
    const tab = await connect(await response.json());
    tabs.push(tab);
    return tab;
  };
  return { newTab, close };
}
