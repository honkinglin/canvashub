import type { CanvasRenderFunction } from '../../types';
import type { InkWashConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { fbm, valueNoise } from '../../runtime/noise';

/** The shape of one stain: how far each pixel is from the middle as ink travels, not as the crow flies. */
interface Shape {
  size: number;
  /** Large lobes. */
  base: Float32Array;
  /** Fine fibers that the ink runs along, mixed in by the bleed setting. */
  fiber: Float32Array;
  /** 0 to 255, where 255 is out of reach. Rebuilt when the bleed changes. */
  reach: Uint8Array;
  bleed: number;
  /** How well each pixel of paper takes the ink. */
  tone: Uint8Array;
}

interface Drop {
  x: number;
  y: number;
  radius: number;
  angle: number;
  flip: number;
  age: number;
  grow: number;
  accent: boolean;
  strength: number;
  shape: Shape;
  canvas: HTMLCanvasElement;
  painted: number;
  /** The part of the canvas the ink has reached. */
  box: { x: number; y: number; w: number; h: number };
}

const LARGE = { size: 208, count: 5 };
const SMALL = { size: 64, count: 4 };
const MAX_LARGE = 26;
const MAX_SMALL = 70;
/** Distance the pointer travels between two dabs of ink. */
const DAB_SPACING = 16;
/** The growing edge is repainted this many times over a drop's growth; in between it is only scaled. */
const STEPS = 90;
/**
 * Stains are put together on a smaller canvas that is then drawn over the paper in one go. Turning and
 * scaling a dozen large pictures is nearly all of the work, and ink is too soft to show the difference.
 */
const LAYER_SCALE = 0.5;

/**
 * Ink dropped on wet paper: every drop soaks outward along the fibers, leaves a darker rim where it
 * stops, and slowly dries away. The pointer works as a brush and a click lets a large drop fall.
 */
export const render: CanvasRenderFunction<InkWashConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let clock = 0;
  let started = false;
  let drops: Drop[] = [];
  const shapes: Record<number, Shape[]> = { [LARGE.size]: [], [SMALL.size]: [] };
  const spare: Record<number, HTMLCanvasElement[]> = { [LARGE.size]: [], [SMALL.size]: [] };
  const pointer = { x: 0, y: 0, has: false, travelled: 0 };
  const seed = Math.random() * 1000;

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const makeShape = (size: number, index: number): Shape => {
    const base = new Float32Array(size * size);
    const fiber = new Float32Array(size * size);
    const tone = new Uint8Array(size * size);
    const z = seed + index * 13.7;
    const detail = size / LARGE.size;
    for (let py = 0, i = 0; py < size; py += 1) {
      const y = (py / (size - 1)) * 2 - 1;
      for (let px = 0; px < size; px += 1, i += 1) {
        const x = (px / (size - 1)) * 2 - 1;
        const r = Math.hypot(x, y);
        if (r >= 1) {
          base[i] = 9;
          continue;
        }
        base[i] = r * (1 + (fbm(x * 1.9 + 9, y * 1.9 + 9, z) - 0.5) * 1.1);
        // Ridges make thin veins; a finer layer frays them.
        const vein = Math.abs(valueNoise(x * 8 + 40, y * 8 + 40, z) - 0.5) * 2;
        const fray = valueNoise(x * 30 * detail + 90, y * 30 * detail + 90, z);
        fiber[i] = (vein * 0.65 + fray * 0.35 - 0.38) * (0.3 + r);
        tone[i] = 255 * clamp(0.25 + fbm(x * 2.6 + 70, y * 2.6 + 70, z) * 1.05 - fiber[i] * 0.35, 0, 1);
      }
    }
    return { size, base, fiber, reach: new Uint8Array(size * size), bleed: -1, tone };
  };

  /** Shapes are made one at a time as they are first needed, so the effect starts without a pause. */
  const pickShape = ({ size, count }: { size: number; count: number }) => {
    const list = shapes[size];
    if (list.length < count) list.push(makeShape(size, list.length));
    return list[Math.floor(Math.random() * list.length)];
  };

  const addDrop = (x: number, y: number, radius: number, small: boolean, strength: number, accent: boolean) => {
    const kind = small ? SMALL : LARGE;
    const peers = drops.filter((drop) => drop.shape.size === kind.size);
    if (peers.length >= (small ? MAX_SMALL : MAX_LARGE)) {
      spare[kind.size].push(peers[0].canvas);
      drops = drops.filter((drop) => drop !== peers[0]);
    }
    let surface = spare[kind.size].pop();
    if (!surface) {
      surface = document.createElement('canvas');
      surface.width = kind.size;
      surface.height = kind.size;
    }
    const drop: Drop = {
      x,
      y,
      radius,
      angle: Math.random() * Math.PI * 2,
      flip: Math.random() < 0.5 ? -1 : 1,
      age: 0,
      grow: small ? randomBetween(1.2, 2) : randomBetween(3.5, 6),
      accent,
      strength,
      shape: pickShape(kind),
      canvas: surface,
      painted: -1,
      box: { x: 0, y: 0, w: 0, h: 0 },
    };
    drops.push(drop);
    return drop;
  };

  const unit = () => Math.min(width, height) * clamp(config.dropSize, 0.3, 2);

  const addAmbient = () => {
    const accent = Math.random() < clamp(config.accentAmount, 0, 1);
    const radius = unit() * (accent ? randomBetween(0.12, 0.22) : randomBetween(0.16, 0.5));
    return addDrop(randomBetween(-0.02, 1.02) * width, randomBetween(-0.02, 1.02) * height, radius, false, randomBetween(0.45, 1), accent);
  };

  const localPoint = (event: { clientX: number; clientY: number }) => {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onMove = (event: { clientX: number; clientY: number }) => {
    const { x, y } = localPoint(event);
    const amount = clamp(config.pointerInk, 0, 1);
    if (pointer.has && amount > 0 && width > 1) {
      const distance = Math.hypot(x - pointer.x, y - pointer.y);
      pointer.travelled += distance;
      // A slow brush is heavy with ink, a quick one runs dry.
      const load = clamp(1.25 - distance / 90, 0.35, 1);
      let dabs = Math.min(8, Math.floor(pointer.travelled / DAB_SPACING));
      const total = dabs;
      while (dabs > 0) {
        const t = 1 - (dabs - 1) / total;
        const radius = unit() * randomBetween(0.07, 0.12) * (0.5 + load * 0.6);
        addDrop(
          pointer.x + (x - pointer.x) * t + randomBetween(-4, 4),
          pointer.y + (y - pointer.y) * t + randomBetween(-4, 4),
          radius,
          true,
          amount * load * 0.55,
          false
        );
        dabs -= 1;
      }
      if (total > 0) pointer.travelled = 0;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.has = true;
  };

  const onDown = (event: { clientX: number; clientY: number }) => {
    const { x, y } = localPoint(event);
    if (width > 1) addDrop(x, y, unit() * randomBetween(0.3, 0.42), false, 1, Math.random() < clamp(config.accentAmount, 0, 1));
  };

  const onLeave = () => {
    pointer.has = false;
    pointer.travelled = 0;
  };
  const onTouchStart = (event: TouchEvent) => {
    onLeave();
    if (event.touches[0]) onMove(event.touches[0]);
  };
  const onTouchMove = (event: TouchEvent) => {
    if (event.touches[0]) onMove(event.touches[0]);
  };

  pointerTarget.addEventListener('mousemove', onMove, { passive: true });
  pointerTarget.addEventListener('mouseleave', onLeave);
  pointerTarget.addEventListener('click', onDown);
  pointerTarget.addEventListener('touchstart', onTouchStart, { passive: true });
  pointerTarget.addEventListener('touchmove', onTouchMove, { passive: true });
  pointerTarget.addEventListener('touchend', onLeave);

  const alphaAt = new Uint8Array(256);

  /** Colors every pixel the ink has reached. `front` is how far it has run, from 0 to 1. */
  const paint = (drop: Drop, front: number) => {
    const { shape } = drop;
    const bleed = clamp(config.bleed, 0, 1);
    if (shape.bleed !== bleed) {
      for (let i = 0; i < shape.reach.length; i += 1) {
        shape.reach[i] = clamp((shape.base[i] + shape.fiber[i] * (0.12 + bleed * 0.6)) * 255, 0, 255);
      }
      shape.bleed = bleed;
    }

    // The lobes stay inside the square, so the edge is never cut off.
    const edge = front * 0.7;
    // A sharp front on dry paper, a long pale fringe on wet.
    const soft = 0.05 + 0.4 * bleed * front;
    const rim = clamp(config.edgeDarkness, 0, 1) * front;
    for (let i = 0; i < 256; i += 1) {
      const inside = clamp((edge - i / 255) / soft, 0, 1) ** 1.3;
      const depth = clamp((edge - i / 255) / (0.13 + soft * 1.4), 0, 1);
      // Pale toward the middle once the ink has moved out to the rim.
      const body = 1 - rim * 0.5;
      alphaAt[i] = 255 * inside * (body + (1 - body) * Math.sin(Math.PI * Math.min(1, depth)));
    }

    const target = drop.canvas.getContext('2d');
    if (!target) return;
    const image = target.createImageData(shape.size, shape.size);
    const pixels = new Uint32Array(image.data.buffer);
    const { r, g, b } = hexToRgb(drop.accent ? config.accentColor : config.inkColor);
    const color = (b << 16) | (g << 8) | r;
    const { size } = shape;
    let left = size;
    let right = -1;
    let top = size;
    let bottom = -1;
    for (let y = 0, i = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1, i += 1) {
        const alpha = alphaAt[shape.reach[i]];
        if (!alpha) continue;
        pixels[i] = (((alpha * shape.tone[i]) >> 8) << 24) | color;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        bottom = y;
      }
    }
    // One pixel of margin, so the edge still fades to nothing when it is scaled up.
    const x = Math.max(0, left - 1);
    const y = Math.max(0, top - 1);
    drop.box = { x, y, w: Math.max(0, Math.min(size, right + 2) - x), h: Math.max(0, Math.min(size, bottom + 2) - y) };
    target.putImageData(image, 0, 0);
  };

  // Paper texture: a tile of light and dark specks and a few longer fibers.
  const grain = document.createElement('canvas');
  grain.width = 192;
  grain.height = 192;
  const grainCtx = grain.getContext('2d');
  if (grainCtx) {
    for (let i = 0; i < 2600; i += 1) {
      grainCtx.fillStyle = Math.random() < 0.5 ? 'rgba(0, 0, 0, 0.07)' : 'rgba(255, 255, 255, 0.09)';
      grainCtx.fillRect(Math.random() * 192, Math.random() * 192, 1 + Math.random(), 1 + Math.random());
    }
    grainCtx.lineWidth = 0.6;
    for (let i = 0; i < 46; i += 1) {
      const x = 14 + Math.random() * 164;
      const y = 14 + Math.random() * 164;
      grainCtx.strokeStyle = i % 2 ? 'rgba(0, 0, 0, 0.09)' : 'rgba(255, 255, 255, 0.12)';
      grainCtx.beginPath();
      grainCtx.moveTo(x, y);
      grainCtx.quadraticCurveTo(x + randomBetween(-8, 8), y + randomBetween(-8, 8), x + randomBetween(-13, 13), y + randomBetween(-13, 13));
      grainCtx.stroke();
    }
  }
  const layer = document.createElement('canvas');
  const layerCtx = layer.getContext('2d');
  const grainPattern = ctx.createPattern(grain, 'repeat');

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000) * clamp(config.speed, 0.2, 3);
    lastTime = now;
    updateSize();

    if (width <= 1 || height <= 1 || !layerCtx) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const rate = clamp(config.dropRate, 0, 3);
    if (!started) {
      started = true;
      // Begin with a sheet that already has some ink on it.
      for (let i = 0; i < Math.ceil(rate * 7); i += 1) addAmbient().age = randomBetween(0.6, 5);
    }
    clock -= dt;
    if (rate > 0 && clock <= 0) {
      addAmbient();
      clock = randomBetween(0.5, 1.5) / rate;
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    const life = clamp(config.lifespan, 4, 30);
    const strength = clamp(config.inkStrength, 0.1, 1);
    const kept: Drop[] = [];
    const layerWidth = Math.ceil(canvas.width * LAYER_SCALE);
    const layerHeight = Math.ceil(canvas.height * LAYER_SCALE);
    if (layer.width !== layerWidth || layer.height !== layerHeight) {
      layer.width = layerWidth;
      layer.height = layerHeight;
    }
    layerCtx.setTransform(1, 0, 0, 1, 0, 0);
    layerCtx.clearRect(0, 0, layerWidth, layerHeight);
    const toLayer = layerWidth / width;
    for (const drop of drops) {
      drop.age += dt;
      const total = drop.shape.size === SMALL.size ? life * 0.55 : life;
      if (drop.age >= total) {
        spare[drop.shape.size].push(drop.canvas);
        continue;
      }
      kept.push(drop);

      // Runs out fast, then creeps.
      const grown = 1 - (1 - Math.min(1, drop.age / drop.grow)) ** 3;
      const step = Math.ceil(grown * STEPS);
      if (step !== drop.painted) {
        drop.painted = step;
        paint(drop, step / STEPS);
      }

      const dry = clamp((total - drop.age) / (total * 0.55), 0, 1);
      const { box } = drop;
      if (!box.w || !box.h) continue;
      layerCtx.globalAlpha = strength * drop.strength * dry * dry * (3 - 2 * dry);
      layerCtx.setTransform(toLayer, 0, 0, toLayer, drop.x * toLayer, drop.y * toLayer);
      layerCtx.rotate(drop.angle);
      layerCtx.scale(drop.flip, 1);
      const r = drop.radius * 1.35;
      const unitSize = (r * 2) / drop.shape.size;
      layerCtx.drawImage(drop.canvas, box.x, box.y, box.w, box.h, box.x * unitSize - r, box.y * unitSize - r, box.w * unitSize, box.h * unitSize);
    }
    drops = kept;
    ctx.drawImage(layer, 0, 0, width, (layerHeight / layerWidth) * width);

    const grainAmount = clamp(config.paperGrain, 0, 1);
    if (grainAmount > 0 && grainPattern) {
      ctx.globalAlpha = grainAmount;
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.globalAlpha = 1;

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
      pointerTarget.removeEventListener('mousemove', onMove);
      pointerTarget.removeEventListener('mouseleave', onLeave);
      pointerTarget.removeEventListener('click', onDown);
      pointerTarget.removeEventListener('touchstart', onTouchStart);
      pointerTarget.removeEventListener('touchmove', onTouchMove);
      pointerTarget.removeEventListener('touchend', onLeave);
    },
    updateConfig: (newConfig) => {
      config = { ...newConfig };
      // Stains that have stopped growing pick up new colors too.
      for (const drop of drops) drop.painted = -1;
    },
  };
};
