// Runs in the browser for check-speed.mjs: times the drawing of one effect.
import { backgrounds } from '/src/backgrounds/index.ts';

const WIDTH = 800;
const HEIGHT = 500;
const FRAME_MS = 1000 / 60;
/** Frames drawn first, so particles, trails and branches have built up. */
const WARMUP = 90;
const BLOCKS = 5;
const BLOCK_FRAMES = 12;

const realNow = performance.now.bind(performance);
const realRandom = Math.random;
const realRequest = window.requestAnimationFrame;
const realCancel = window.cancelAnimationFrame;

/** Drawn in memory rather than on the graphics card, so machines with and without one agree. */
const makeCanvas = () => {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  canvas.style.cssText = `position:fixed;left:0;top:0;width:${WIDTH}px;height:${HEIGHT}px`;
  document.body.append(canvas);
  return { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true }) };
};

/** Drawing is queued until something reads the canvas, so read a pixel to have it done now. */
const finish = (ctx) => ctx.getImageData(0, 0, 1, 1);

const median = (values) => [...values].sort((a, b) => a - b)[values.length >> 1];

/** Middle of a few averages, so one interruption by the system does not count. */
const time = (frame, count = BLOCKS) => {
  const blocks = [];
  for (let block = 0; block < count; block += 1) {
    const start = realNow();
    for (let i = 0; i < BLOCK_FRAMES; i += 1) frame();
    blocks.push((realNow() - start) / BLOCK_FRAMES);
  }
  return median(blocks);
};

/** One frame of ordinary canvas work: the unit effects are measured in. */
const reference = makeCanvas();
const drawReference = () => {
  const { ctx } = reference;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 300; i += 1) {
    const x = (i * 137) % WIDTH;
    const y = (i * 71) % HEIGHT;
    ctx.strokeStyle = `hsl(${i}, 80%, 50%)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 24, y + 16);
    ctx.stroke();
    ctx.fillStyle = `rgba(${i % 255}, 120, 200, 0.5)`;
    ctx.beginPath();
    ctx.arc(y, x % HEIGHT, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  finish(ctx);
};

/** Average cost of a frame of one look, in reference frames. */
const measure = (render, config) => {
  const { canvas, ctx } = makeCanvas();
  const pointerTarget = new EventTarget();
  let now = realNow();
  let seed = 7;
  let nextId = 1;
  let frames = new Map();
  performance.now = () => now;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  window.requestAnimationFrame = (callback) => {
    frames.set(nextId, callback);
    return nextId++;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);

  let count = 0;
  const send = (type, x, y) => pointerTarget.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, cancelable: true }));
  // The pointer circles and clicks about once a second, as in the gallery.
  const frame = () => {
    now += FRAME_MS;
    count += 1;
    const x = WIDTH * (0.5 + 0.34 * Math.sin(count * 0.023));
    const y = HEIGHT * (0.5 + 0.3 * Math.sin(count * 0.016 + 1.2));
    if (count % 2) send('mousemove', x, y);
    if (count % 60 === 1) for (const type of ['mousedown', 'mouseup', 'click']) send(type, x, y);
    const due = frames;
    frames = new Map();
    for (const callback of due.values()) callback(now);
    finish(ctx);
  };

  let controller;
  try {
    controller = render(canvas, ctx, { ...config }, { pointerTarget, pixelRatio: 1 });
    send('mouseenter', WIDTH / 2, HEIGHT / 2);
    for (let i = 0; i < WARMUP; i += 1) frame();
    const before = time(drawReference, 3);
    const cost = time(frame);
    return cost / ((before + time(drawReference, 3)) / 2);
  } finally {
    controller?.cleanup();
    performance.now = realNow;
    Math.random = realRandom;
    window.requestAnimationFrame = realRequest;
    window.cancelAnimationFrame = realCancel;
    canvas.remove();
  }
};

window.checkSpeed = async (id) => {
  const effect = backgrounds.find((bg) => bg.id === id);
  const render = await effect.loadRender();
  const looks = [{ name: 'default', config: {} }, ...(effect.presets ?? [])];
  return looks.map(({ name, config }) => ({ name, cost: measure(render, { ...effect.defaultConfig, ...config }) }));
};
