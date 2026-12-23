import type { CanvasRenderFunction } from '../../types';
import type { PixelFireConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { valueNoise } from '../../runtime/noise';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

/** Few enough shades that the flames keep visible steps, like an old game's palette. */
const SHADES = 14;
const STEPS_PER_SECOND = 34;

/**
 * The classic fire automaton: every cell takes the heat of the one below it, a little cooler
 * and nudged sideways at random, so heat fed in at the bottom row climbs and flickers out.
 * The grid is painted one pixel per cell and scaled up without smoothing.
 */
export const render: CanvasRenderFunction<PixelFireConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let heat = new Float32Array(0);
  let palette = new Uint32Array(SHADES);
  let image: ImageData | null = null;
  let pixels = new Uint32Array(0);
  let pending = 0;
  let time = Math.random() * 100;
  let lastTime = performance.now();
  const sparks: Spark[] = [];
  const pointer = { x: 0, y: 0, active: false, strength: 0 };
  const grid = document.createElement('canvas');
  const gridCtx = grid.getContext('2d');

  const onMove = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = clientX - rect.left;
    pointer.y = clientY - rect.top;
    pointer.active = true;
  };
  const onMouseMove = (event: MouseEvent) => onMove(event.clientX, event.clientY);
  const onTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) onMove(touch.clientX, touch.clientY);
  };
  const onLeave = () => {
    pointer.active = false;
  };

  pointerTarget.addEventListener('mousemove', onMouseMove, { passive: true });
  pointerTarget.addEventListener('touchmove', onTouchMove, { passive: true });
  pointerTarget.addEventListener('mouseleave', onLeave);
  pointerTarget.addEventListener('touchend', onLeave);

  const buildPalette = () => {
    const stops = [config.backgroundColor, config.edgeColor, config.midColor, config.coreColor].map(hexToRgb);
    palette = Uint32Array.from({ length: SHADES }, (_, shade) => {
      const at = (shade / (SHADES - 1)) * (stops.length - 1);
      const index = Math.min(stops.length - 2, Math.floor(at));
      const t = at - index;
      const from = stops[index];
      const to = stops[index + 1];
      const channel = (a: number, b: number) => Math.round(a + (b - a) * t);
      return ((255 << 24) | (channel(from.b, to.b) << 16) | (channel(from.g, to.g) << 8) | channel(from.r, to.r)) >>> 0;
    });
  };

  const cellSize = () => clamp(Math.round(config.pixelSize), 4, 24);

  const step = () => {
    const size = cellSize();
    time += 1 / STEPS_PER_SECOND;
    const source = (rows - 1) * cols;
    for (let x = 0; x < cols; x += 1) {
      // Heat decides how high a cell climbs, so fuel that comes in uneven gusts breaks into tongues.
      const gust = valueNoise((x * size) / 75, time * 2.4, 0) * 0.65 + valueNoise((x * size) / 260, time * 0.5, 9) * 0.35;
      heat[source + x] = clamp(0.3 + gust * gust * 1.7, 0, 1);
    }

    if (pointer.strength > 0.02 && config.pointerHeat > 0) {
      const radius = clamp(config.pointerRadius, 20, 240) / size;
      const px = pointer.x / size;
      const py = pointer.y / size;
      const amount = clamp(config.pointerHeat, 0, 1) * pointer.strength;
      for (let y = Math.max(0, Math.floor(py - radius)); y <= Math.min(rows - 1, Math.ceil(py + radius)); y += 1) {
        for (let x = Math.max(0, Math.floor(px - radius)); x <= Math.min(cols - 1, Math.ceil(px + radius)); x += 1) {
          const distance = Math.hypot(x - px, y - py) / radius;
          if (distance >= 1 || Math.random() < 0.45) continue;
          const index = y * cols + x;
          heat[index] = Math.max(heat[index], amount * (1 - distance * distance));
        }
      }
    }

    // Average cooling per row that lets full heat reach the wanted height.
    const cooling = 2 / Math.max(4, rows * clamp(config.flameHeight, 0.1, 1) * 1.25);
    const wind = clamp(config.wind, -1, 1);
    for (let y = 0; y < rows - 1; y += 1) {
      const row = y * cols;
      for (let x = 0; x < cols; x += 1) {
        const roll = Math.random();
        const nudge = Math.random() < Math.abs(wind) * 0.7 ? Math.sign(wind) : roll < 0.3 ? -1 : roll > 0.7 ? 1 : 0;
        const from = clamp(x - nudge, 0, cols - 1);
        // Part of the heat comes straight from below, which keeps rows from smearing into streaks.
        const below = heat[row + cols + from] * 0.55 + heat[row + cols + x] * 0.45;
        heat[row + x] = Math.max(0, below - Math.random() * cooling);
      }
    }

    const limit = clamp(Math.round(config.sparks), 0, 80);
    if (sparks.length > limit) sparks.length = limit;
    if (sparks.length < limit && Math.random() < 0.5) {
      sparks.push({
        x: Math.random() * cols,
        y: rows * (1 - clamp(config.flameHeight, 0.1, 1) * randomBetween(0.2, 0.6)),
        vx: randomBetween(-0.15, 0.15),
        vy: randomBetween(-0.75, -0.3),
        life: 1,
      });
    }
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const spark = sparks[i];
      spark.vx += randomBetween(-0.05, 0.05) + wind * 0.02;
      spark.x += spark.vx + wind * 0.4;
      spark.y += spark.vy;
      spark.life -= 0.016;
      if (spark.life <= 0 || spark.y < 0) sparks.splice(i, 1);
    }
  };

  const rebuild = (nextCols: number, nextRows: number) => {
    cols = nextCols;
    rows = nextRows;
    heat = new Float32Array(cols * rows);
    sparks.length = 0;
    grid.width = cols;
    grid.height = rows;
    image = gridCtx?.createImageData(cols, rows) ?? null;
    pixels = image ? new Uint32Array(image.data.buffer) : new Uint32Array(0);
    // Start already burning; very fine grids catch up on screen instead of stalling the page.
    const warmup = Math.min(rows, Math.floor(3_000_000 / (cols * rows)));
    for (let i = 0; i < warmup; i += 1) step();
  };

  buildPalette();

  const draw = (now: number) => {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const size = cellSize();
    const nextCols = Math.ceil(width / size);
    const nextRows = Math.ceil(height / size);
    if (nextCols !== cols || nextRows !== rows) rebuild(nextCols, nextRows);

    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * 6);
    pending = Math.min(4, pending + dt * STEPS_PER_SECOND * clamp(config.speed, 0.2, 2));
    while (pending >= 1) {
      step();
      pending -= 1;
    }

    if (gridCtx && image) {
      for (let i = 0; i < pixels.length; i += 1) pixels[i] = palette[Math.round(heat[i] * (SHADES - 1))];
      for (const spark of sparks) {
        const x = Math.floor(spark.x);
        const y = Math.floor(spark.y);
        if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
        const index = y * cols + x;
        pixels[index] = palette[Math.max(Math.round(heat[index] * (SHADES - 1)), Math.round(spark.life * (SHADES - 3)))];
      }
      gridCtx.putImageData(image, 0, 0);
      ctx.imageSmoothingEnabled = false;
      // Anchored to the bottom edge, where the fire sits.
      ctx.drawImage(grid, 0, height - rows * size, cols * size, rows * size);
    }

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
      pointerTarget.removeEventListener('mousemove', onMouseMove);
      pointerTarget.removeEventListener('touchmove', onTouchMove);
      pointerTarget.removeEventListener('mouseleave', onLeave);
      pointerTarget.removeEventListener('touchend', onLeave);
    },
    updateConfig: (newConfig) => {
      config = { ...newConfig };
      buildPalette();
    },
  };
};
