import type { CanvasRenderFunction } from '../../types';
import type { TopoLinesConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

const hash3 = (x: number, y: number, z: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const fade = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth 3D value noise in [0, 1]; z is used as time. */
const valueNoise = (x: number, y: number, z: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w
  );
};

const fbm = (x: number, y: number, z: number) =>
  valueNoise(x, y, z) * 0.65 + valueNoise(x * 2.1 + 17, y * 2.1 + 31, z * 1.3) * 0.35;

/**
 * Contour lines of an animated noise height field, traced with marching squares.
 * The pointer raises a soft hill that the lines flow around.
 */
export const render: CanvasRenderFunction<TopoLinesConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 50;
  let lastTime = performance.now();
  let field = new Float32Array(0);
  const pointer = { x: 0, y: 0, active: false, strength: 0 };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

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

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt * clamp(config.speed, 0, 2) * 0.25;
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const cell = clamp(Math.round(config.cellSize), 6, 32);
    const cols = Math.ceil(width / cell) + 1;
    const rows = Math.ceil(height / cell) + 1;
    if (field.length !== cols * rows) field = new Float32Array(cols * rows);

    // Sample the height field once per grid corner.
    const scale = clamp(config.noiseScale, 0.4, 6) / Math.max(width, height);
    const hill = clamp(config.pointerHill, 0, 2);
    const radius = clamp(config.pointerRadius, 40, 500);
    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * 4);
    const hillAmount = hill * pointer.strength * 0.5;
    const invR2 = 1 / (radius * radius);
    for (let j = 0; j < rows; j += 1) {
      const y = j * cell;
      for (let i = 0; i < cols; i += 1) {
        const x = i * cell;
        let value = fbm(x * scale * 3, y * scale * 3, time);
        if (hillAmount > 0) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          value += hillAmount * Math.exp(-(dx * dx + dy * dy) * invR2);
        }
        field[j * cols + i] = value;
      }
    }

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    const levels = clamp(Math.round(config.levels), 3, 30);
    const accentEvery = clamp(Math.round(config.accentEvery), 0, 10);
    const opacity = clamp(config.lineOpacity, 0.1, 1);
    const line = hexToRgb(config.lineColor);
    const accent = hexToRgb(config.accentColor);
    ctx.lineWidth = clamp(config.lineWidth, 0.5, 3);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (let level = 1; level <= levels; level += 1) {
      // Spread thresholds over the range the field actually covers (~0.15–0.85, plus the hill).
      const threshold = 0.15 + (0.7 * level) / (levels + 1);
      const isAccent = accentEvery > 0 && level % accentEvery === 0;
      const color = isAccent ? accent : line;
      ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${isAccent ? Math.min(1, opacity + 0.2) : opacity})`;
      ctx.beginPath();

      for (let j = 0; j < rows - 1; j += 1) {
        for (let i = 0; i < cols - 1; i += 1) {
          const a = field[j * cols + i];
          const b = field[j * cols + i + 1];
          const c = field[(j + 1) * cols + i + 1];
          const d = field[(j + 1) * cols + i];
          const index = (a > threshold ? 8 : 0) | (b > threshold ? 4 : 0) | (c > threshold ? 2 : 0) | (d > threshold ? 1 : 0);
          if (index === 0 || index === 15) continue;

          const x = i * cell;
          const y = j * cell;
          // Edge crossing points, linearly interpolated.
          const top = x + cell * ((threshold - a) / (b - a));
          const right = y + cell * ((threshold - b) / (c - b));
          const bottom = x + cell * ((threshold - d) / (c - d));
          const left = y + cell * ((threshold - a) / (d - a));

          const segment = (x1: number, y1: number, x2: number, y2: number) => {
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
          };

          switch (index) {
            case 1:
            case 14:
              segment(x, left, bottom, y + cell);
              break;
            case 2:
            case 13:
              segment(bottom, y + cell, x + cell, right);
              break;
            case 3:
            case 12:
              segment(x, left, x + cell, right);
              break;
            case 4:
            case 11:
              segment(top, y, x + cell, right);
              break;
            case 5:
              segment(x, left, top, y);
              segment(bottom, y + cell, x + cell, right);
              break;
            case 6:
            case 9:
              segment(top, y, bottom, y + cell);
              break;
            case 7:
            case 8:
              segment(x, left, top, y);
              break;
            case 10:
              segment(top, y, x + cell, right);
              segment(x, left, bottom, y + cell);
              break;
          }
        }
      }
      ctx.stroke();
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
    },
  };
};
