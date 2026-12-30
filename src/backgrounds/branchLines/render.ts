import type { CanvasRenderFunction } from '../../types';
import type { BranchLinesConfig } from './types';
import { hexToHsl } from '../../runtime/color';

interface Dir {
  x: number;
  y: number;
}

interface BaseLine {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
}

interface Line extends BaseLine {
  nx: number;
  ny: number;
  dist: number;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const DIRS: Dir[] = [
  { x: 0, y: 1 },
  { x: 1, y: 0 },
  { x: 0, y: -1 },
  { x: -1, y: 0 },
  { x: 0.7, y: 0.7 },
  { x: 0.7, y: -0.7 },
  { x: -0.7, y: 0.7 },
  { x: -0.7, y: -0.7 },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

const hexToRgb = (hex: string): Rgb => {
  const normalized = hex.trim().replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((char) => char + char)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return { r: 34, g: 34, b: 34 };
  }

  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

const pickDirection = (parent: { nx: number; ny: number }) => {
  let dir = DIRS[Math.floor(Math.random() * DIRS.length)];
  let guard = 0;
  while (
    guard < 16 &&
    ((dir.x === parent.nx && dir.y === parent.ny) || (dir.x === -parent.nx && dir.y === -parent.ny))
  ) {
    dir = DIRS[Math.floor(Math.random() * DIRS.length)];
    guard += 1;
  }
  return dir;
};

/** Glow layers around a line, from the widest to the narrowest, in multiples of the blur's sigma. */
const GLOW_STEPS = [2, 1.3, 0.75, 0.25, -0.25, -0.8, -1.5];

/** Share of a bell curve that lies below `x`. */
const bellBelow = (x: number) => 1 / (1 + Math.exp(-1.7 * x));

export const render: CanvasRenderFunction<BranchLinesConfig> = (canvas, ctx, initialConfig, options) => {
  let config = { ...initialConfig };
  let animationId = 0;
  let lastTime = performance.now();
  let width = 0;
  let height = 0;
  let sizeSignature = '';
  let bg = hexToRgb(config.backgroundColor);
  let own = hexToHsl(config.lineColor);

  let lines: Line[] = [];
  let frame = 0;
  let sinceLastSpawn = 0;

  const starter: BaseLine & { nx: number; ny: number } = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    nx: 0,
    ny: 0,
    width: config.initialWidth,
  };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const getColor = (x: number) => {
    const hue = (x / Math.max(1, width)) * 360 + frame;
    // One color still drifts a little, so crossing branches stay apart.
    if (config.colorMode === 'fixed') return `hsl(${own.h + 8 * Math.sin((hue * Math.PI) / 180)}, ${own.s}%, ${own.l}%)`;
    return `hsl(${hue}, 80%, 50%)`;
  };

  /**
   * Strokes the current path with the glow a canvas shadow would give it. A shadow is blurred
   * anew for every stroke, which with hundreds of lines is far too slow, so the blurred edge
   * is built from a few wider see-through strokes instead.
   */
  const strokeGlow = (lineWidth: number, sigma: number) => {
    // Too soft an edge to see: the shadow is just the line once more, which brightens it.
    if (sigma < 0.5) {
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      return;
    }
    let covered = 0;
    for (const step of GLOW_STEPS) {
      const reach = lineWidth / 2 + step * sigma;
      if (reach <= 0) break;
      // How strong the blurred line is half a layer inside this one's edge.
      const x = Math.max(0, reach - 0.25 * sigma);
      const level = bellBelow((x + lineWidth / 2) / sigma) - bellBelow((x - lineWidth / 2) / sigma);
      ctx.globalAlpha = Math.max(0, level - covered);
      ctx.lineWidth = reach * 2;
      ctx.stroke();
      covered = level;
    }
    ctx.globalAlpha = 1;
  };

  const makeLine = (parent: BaseLine & { nx: number; ny: number }): Line => {
    const dir = pickDirection(parent);
    const speed = clamp(config.speed, 0.2, 20);
    const minDist = clamp(config.minDist, 2, 80);
    const maxDist = clamp(config.maxDist, minDist + 1, 120);
    const widthDecay = clamp(config.widthDecay, 1.05, 2.5);
    return {
      x: parent.x,
      y: parent.y,
      nx: dir.x,
      ny: dir.y,
      vx: dir.x * speed,
      vy: dir.y * speed,
      width: parent.width / widthDecay,
      dist: randomBetween(minDist, maxDist),
    };
  };

  const init = () => {
    updateSize();
    sizeSignature = `${Math.round(width)}x${Math.round(height)}`;
    starter.x = width * 0.5;
    starter.y = height * 0.5;
    starter.width = clamp(config.initialWidth, 1, 28);
    lines = [];
    sinceLastSpawn = 0;
    frame = 0;

    const count = clamp(Math.round(config.initialLines), 1, 40);
    for (let i = 0; i < count; i += 1) {
      lines.push(makeLine(starter));
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgb(${bg.r}, ${bg.g}, ${bg.b})`;
    ctx.fillRect(0, 0, width, height);
  };

  init();

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    const frameScale = dt * 60;
    lastTime = now;

    updateSize();
    const nextSignature = `${Math.round(width)}x${Math.round(height)}`;
    if (nextSignature !== sizeSignature) {
      init();
    }
    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    frame += clamp(config.hueShiftSpeed, 0, 8) * frameScale;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(${bg.r}, ${bg.g}, ${bg.b}, ${clamp(config.trailFade, 0.001, 0.25)})`;
    ctx.fillRect(0, 0, width, height);

    // Light added up turns blue lines cyan and red ones orange, so one color is simply painted.
    ctx.globalCompositeOperation = config.colorMode === 'fixed' ? 'source-over' : 'lighter';
    const shadowBlur = clamp(config.shadowBlur, 0, 8);
    // A shadow's sigma is half its blur, in screen pixels whatever the canvas scale.
    const sigma = shadowBlur / 2 / ((options?.pixelRatio ?? window.devicePixelRatio) || 1);

    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const line = lines[i];
      const prevX = line.x;
      const prevY = line.y;

      line.x += line.vx * frameScale;
      line.y += line.vy * frameScale;
      line.dist -= frameScale;

      let dead = false;
      if (line.x < 0 || line.x > width || line.y < 0 || line.y > height) {
        dead = true;
      }

      if (!dead && line.dist <= 0 && line.width > 1) {
        line.dist = randomBetween(clamp(config.minDist, 2, 80), clamp(config.maxDist, clamp(config.minDist, 2, 80) + 1, 120));

        const limit = clamp(Math.round(config.maxLines), 10, 800);
        if (lines.length < limit) lines.push(makeLine(line));
        if (lines.length < limit && Math.random() < clamp(config.branchChance, 0, 1)) {
          lines.push(makeLine(line));
        }

        if (Math.random() < clamp(config.dieChance, 0, 1)) {
          dead = true;
        }
      }

      ctx.strokeStyle = getColor(line.x);
      ctx.beginPath();
      ctx.moveTo(line.x, line.y);
      ctx.lineTo(prevX, prevY);
      if (sigma > 0) strokeGlow(line.width, sigma);
      ctx.lineWidth = line.width;
      ctx.stroke();

      if (dead) {
        lines.splice(i, 1);
      }
    }

    sinceLastSpawn += frameScale;
    if (
      lines.length < clamp(Math.round(config.maxLines), 10, 800) &&
      sinceLastSpawn > clamp(config.spawnInterval, 1, 80) &&
      Math.random() < clamp(config.spawnChance, 0, 1)
    ) {
      sinceLastSpawn = 0;
      lines.push(makeLine(starter));

      ctx.shadowBlur = shadowBlur;
      ctx.fillStyle = ctx.shadowColor = getColor(starter.x);
      ctx.beginPath();
      ctx.arc(starter.x, starter.y, clamp(config.initialWidth, 1, 28), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
    },
    updateConfig: (newConfig) => {
      const prev = config;
      config = { ...newConfig };
      own = hexToHsl(config.lineColor);
      if (prev.backgroundColor !== config.backgroundColor) {
        bg = hexToRgb(config.backgroundColor);
      }

      const rebuildNeeded =
        prev.minDist !== config.minDist ||
        prev.maxDist !== config.maxDist ||
        prev.initialWidth !== config.initialWidth ||
        prev.initialLines !== config.initialLines ||
        prev.speed !== config.speed ||
        prev.widthDecay !== config.widthDecay;

      if (rebuildNeeded) {
        init();
      }
    },
  };
};
