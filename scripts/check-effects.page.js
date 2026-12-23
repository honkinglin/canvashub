// Runs inside headless Chrome for check-effects.mjs, served by Vite.
//
// Effects are played on a virtual clock with seeded randomness: frames run back to back
// instead of in real time, and every run of the same code draws the same pixels.
const WIDTH = 800;
const HEIGHT = 450;
const FRAME_MS = 1000 / 30;
const FRAMES = 75;
/** Frames whose pixels are looked at. */
const SAMPLES = [30, 45, 60, FRAMES - 1];
/** An effect must cover at least this share of the canvas with something other than its background. */
const MIN_DRAWN = 0.0005;

/** Installs the clock on a window. Also injected as source into snippet pages, so it must stand alone. */
function installClock(win) {
  let now = 1000;
  let nextId = 1;
  let queue = new Map();
  let seed = 1;
  const errors = [];
  win.performance.now = () => now;
  win.requestAnimationFrame = (callback) => {
    queue.set(nextId, callback);
    return nextId++;
  };
  win.cancelAnimationFrame = (id) => queue.delete(id);
  win.Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  win.addEventListener('error', (event) => errors.push(event.message));
  win.addEventListener('unhandledrejection', (event) => errors.push(String(event.reason)));
  win.console.error = (...args) => errors.push(args.join(' '));
  return {
    errors,
    pending: () => queue.size,
    reset() {
      now = 1000;
      queue = new Map();
      errors.length = 0;
      seed = 1;
    },
    frame(ms) {
      now += ms;
      const due = queue;
      queue = new Map();
      for (const callback of due.values()) callback(now);
    },
  };
}

const clock = installClock(window);

/** Share of pixels that differ from the most common color, and a hash to compare frames. */
const inspect = (canvas, ctx) => {
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = new Uint32Array(data.buffer);
  const counts = new Map();
  let hash = 0;
  for (const pixel of pixels) {
    counts.set(pixel, (counts.get(pixel) ?? 0) + 1);
    hash = (Math.imul(hash, 31) + pixel) | 0;
  }
  let common = 0;
  let most = 0;
  for (const [pixel, count] of counts) if (count > most) [common, most] = [pixel, count];
  const channel = (value, i) => (value >>> (i * 8)) & 255;
  let drawn = 0;
  for (const [pixel, count] of counts) {
    let distance = 0;
    for (let i = 0; i < 4; i++) distance += Math.abs(channel(pixel, i) - channel(common, i));
    if (distance > 12) drawn += count;
  }
  return { drawn: drawn / pixels.length, hash };
};

/** Moves the pointer in a loop, and clicks now and then, whatever the effect listens to. */
const point = (win, canvas, frame) => {
  const t = frame / FRAMES;
  const init = {
    clientX: WIDTH * (0.5 + 0.3 * Math.sin(t * 9)),
    clientY: HEIGHT * (0.5 + 0.25 * Math.cos(t * 7)),
    bubbles: true,
    cancelable: true,
  };
  const fire = (type) => canvas.dispatchEvent(new win.MouseEvent(type, init));
  if (frame === 0) fire('mouseenter');
  fire('mousemove');
  if (frame % 20 === 5) ['mousedown', 'mouseup', 'click'].forEach(fire);
};

/** Plays a mounted effect and returns what is wrong with it. */
const play = (win, winClock, canvas, ctx) => {
  const frames = [];
  for (let frame = 0; frame < FRAMES; frame++) {
    point(win, canvas, frame);
    winClock.frame(FRAME_MS);
    if (SAMPLES.includes(frame)) frames.push(inspect(canvas, ctx));
  }
  const drawn = Math.max(...frames.map((sample) => sample.drawn));
  const problems = [];
  if (drawn < MIN_DRAWN) problems.push(`the canvas stays blank (${(drawn * 100).toFixed(3)}% drawn)`);
  else if (new Set(frames.map((sample) => sample.hash)).size === 1) problems.push('the picture never changes');
  return { problems, drawn };
};

const stage = document.createElement('canvas');
stage.style.cssText = `position:fixed;left:0;top:0;width:${WIDTH}px;height:${HEIGHT}px`;

/** Runs the effect as the site does: render, change the config, resize, clean up. */
const checkRender = (bg, render, config) => {
  clock.reset();
  const canvas = stage.cloneNode();
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const problems = [];
  let drawn = 0;
  try {
    const effect = render(canvas, ctx, config, { pixelRatio: 1 });
    const result = play(window, clock, canvas, ctx);
    problems.push(...result.problems);
    drawn = result.drawn;

    effect.updateConfig({ ...config });
    canvas.width = WIDTH / 2;
    canvas.height = HEIGHT / 2;
    for (let i = 0; i < 3; i++) clock.frame(FRAME_MS);

    effect.cleanup();
    clock.frame(FRAME_MS);
    if (clock.pending()) problems.push('keeps animating after cleanup');
  } catch (error) {
    problems.push(`throws ${error}`);
  }
  canvas.remove();
  return { problems: [...problems, ...new Set(clock.errors)], drawn };
};

/** Runs the copy-ready HTML snippet in a page of its own. */
const checkSnippet = async (bg) => {
  const html = (await bg.loadCodegen())(bg.defaultConfig);
  const frame = document.createElement('iframe');
  frame.style.cssText = `position:fixed;left:0;top:0;border:0;width:${WIDTH}px;height:${HEIGHT}px`;
  const setup = `<script>window.__clock = (${installClock})(window);</script>`;
  if (!html.includes('<head>')) return { problems: ['the snippet has no <head>'], drawn: 0 };
  frame.srcdoc = html.replace('<head>', () => `<head>${setup}`);
  await new Promise((resolve) => {
    frame.onload = resolve;
    document.body.append(frame);
  });
  const win = frame.contentWindow;
  const canvas = win.document.querySelector('canvas');
  const problems = [];
  let drawn = 0;
  try {
    if (!canvas) throw new Error('no canvas in the snippet');
    ({ drawn } = play(win, win.__clock, canvas, canvas.getContext('2d')));
    if (drawn < MIN_DRAWN) problems.push('the canvas stays blank');
  } catch (error) {
    problems.push(`throws ${error}`);
  }
  problems.push(...new Set(win.__clock.errors));
  frame.remove();
  return { problems, drawn };
};

/** Settings that point at nothing: a typo there changes no pixel, so it is looked up instead. */
const checkSettings = (bg) => {
  const known = new Set(Object.keys(bg.defaultConfig));
  const problems = bg.configSchema.filter((item) => !known.has(item.id)).map((item) => `control "${item.id}" has no default value`);
  for (const preset of bg.presets ?? []) {
    for (const key of Object.keys(preset.config)) if (!known.has(key)) problems.push(`preset "${preset.name}" sets unknown "${key}"`);
  }
  return { problems, drawn: null };
};

window.checkEffect = async (id) => {
  const { getBackgroundById } = await import('/src/backgrounds/index.ts');
  const bg = getBackgroundById(id);
  const render = await bg.loadRender();
  const results = [{ name: 'settings', ...checkSettings(bg) }];
  results.push({ name: 'default', ...checkRender(bg, render, { ...bg.defaultConfig }) });
  for (const preset of bg.presets ?? []) {
    results.push({ name: preset.name, ...checkRender(bg, render, { ...bg.defaultConfig, ...preset.config }) });
  }
  results.push({ name: 'snippet', ...(await checkSnippet(bg)) });
  return results;
};
