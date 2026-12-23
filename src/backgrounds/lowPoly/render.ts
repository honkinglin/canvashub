import type { CanvasRenderFunction } from '../../types';
import type { LowPolyConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { fbm, valueNoise } from '../../runtime/noise';

/**
 * A sheet of triangles over a slowly shifting noise terrain. Each facet is one flat color:
 * how it faces a fixed light sets its shade, and a second light that follows the pointer
 * (or wanders when there is none) adds the highlight color to facets turned toward it.
 */
export const render: CanvasRenderFunction<LowPolyConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let time = Math.random() * 100;
  let clock = 0;
  let lastTime = performance.now();
  /** x, y, z per vertex, reused between frames. */
  let points = new Float32Array(0);
  const pointer = { x: 0, y: 0, active: false };
  const light = { x: -1, y: -1 };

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
    clock += dt;
    time += dt * clamp(config.speed, 0, 2);
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const goalX = pointer.active ? pointer.x : width * (0.5 + 0.32 * Math.sin(clock * 0.31));
    const goalY = pointer.active ? pointer.y : height * (0.45 + 0.28 * Math.sin(clock * 0.23 + 1));
    if (light.x < 0) {
      light.x = goalX;
      light.y = goalY;
    }
    const follow = Math.min(1, dt * (pointer.active ? 7 : 1.5));
    light.x += (goalX - light.x) * follow;
    light.y += (goalY - light.y) * follow;

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Rows are a little closer than columns, for near-equilateral triangles; one spare ring hides the rim.
    const size = clamp(config.facetSize, 40, 260);
    const rowHeight = size * 0.87;
    const cols = Math.ceil(width / size) + 4;
    const rows = Math.ceil(height / rowHeight) + 3;
    if (points.length !== cols * rows * 3) points = new Float32Array(cols * rows * 3);
    const wobble = clamp(config.irregularity, 0, 1) * size * 0.75;
    const depth = clamp(config.relief, 0.1, 1.5) * size * 2;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const x = (col - 1.5 + (row % 2) * 0.5) * size;
        const y = (row - 1) * rowHeight;
        const i = (row * cols + col) * 3;
        points[i] = x + (valueNoise(col * 7.3, row * 5.1, time * 0.12) - 0.5) * wobble;
        points[i + 1] = y + (valueNoise(col * 4.7 + 50, row * 8.9, time * 0.12) - 0.5) * wobble;
        points[i + 2] = fbm(x / (size * 2.6), y / (size * 2.6), time * 0.22) * depth;
      }
    }

    const base = hexToRgb(config.backgroundColor);
    const a = hexToRgb(config.colorA);
    const b = hexToRgb(config.colorB);
    const hi = hexToRgb(config.highlightColor);
    const strength = clamp(config.lightStrength, 0, 1);
    const radius = clamp(config.lightRadius, 100, 1000);
    const lightHeight = radius * 0.45;
    const edge = clamp(config.edgeOpacity, 0, 1);
    ctx.lineJoin = 'round';

    const facet = (i: number, j: number, k: number) => {
      const ax = points[i];
      const ay = points[i + 1];
      const az = points[i + 2];
      const ux = points[j] - ax;
      const uy = points[j + 1] - ay;
      const uz = points[j + 2] - az;
      const vx = points[k] - ax;
      const vy = points[k + 1] - ay;
      const vz = points[k + 2] - az;
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const flip = (nz < 0 ? -1 : 1) / (Math.hypot(nx, ny, nz) || 1);
      nx *= flip;
      ny *= flip;
      nz *= flip;
      const cx = ax + (ux + vx) / 3;
      const cy = ay + (uy + vy) / 3;
      const cz = az + (uz + vz) / 3;

      // Fixed light from the upper left: facets leaning away sink toward the background color.
      const shade = clamp(0.66 - nx * 0.75 - ny * 0.85, 0.1, 1.25);
      const t = clamp((cx / width) * 0.55 + (cy / height) * 0.25 + (cz / depth - 0.5) * 0.7 + 0.1, 0, 1);

      const lx = light.x - cx;
      const ly = light.y - cy;
      const distance = Math.hypot(lx, ly, lightHeight);
      const facing = Math.max(0, (nx * lx + ny * ly + nz * lightHeight) / distance);
      const glow = strength * facing * facing * Math.exp(-(lx * lx + ly * ly) / (radius * radius));

      const mix = (from: number, p: number, q: number, h: number) => {
        const lit = from + (p + (q - p) * t - from) * (shade + glow * 0.5);
        return clamp(Math.round(lit + (h - lit) * glow), 0, 255);
      };
      const color = `rgb(${mix(base.r, a.r, b.r, hi.r)}, ${mix(base.g, a.g, b.g, hi.g)}, ${mix(base.b, a.b, b.b, hi.b)})`;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(points[j], points[j + 1]);
      ctx.lineTo(points[k], points[k + 1]);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      // Its own color closes the hairline gaps between neighbours.
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    for (let row = 0; row < rows - 1; row += 1) {
      for (let col = 0; col < cols - 1; col += 1) {
        const p = (row * cols + col) * 3;
        const q = p + 3;
        const r = p + cols * 3;
        const s = r + 3;
        if (row % 2) {
          facet(p, q, s);
          facet(p, s, r);
        } else {
          facet(p, q, r);
          facet(q, s, r);
        }
      }
    }

    if (edge > 0) {
      ctx.globalAlpha = edge;
      ctx.strokeStyle = config.highlightColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let row = 0; row < rows - 1; row += 1) {
        for (let col = 0; col < cols - 1; col += 1) {
          const p = (row * cols + col) * 3;
          const q = p + 3;
          const r = p + cols * 3;
          const s = r + 3;
          ctx.moveTo(points[q], points[q + 1]);
          ctx.lineTo(points[p], points[p + 1]);
          ctx.lineTo(points[r], points[r + 1]);
          const [from, to] = row % 2 ? [p, s] : [q, r];
          ctx.moveTo(points[from], points[from + 1]);
          ctx.lineTo(points[to], points[to + 1]);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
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
