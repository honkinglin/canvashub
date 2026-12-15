import type { CanvasRenderFunction } from '../../types';
import type { VoronoiMosaicConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { valueNoise } from '../../runtime/noise';

interface Site {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tone: number;
  seed: number;
}

type Point = [number, number];

/**
 * Drifting seed points split the screen into Voronoi cells, drawn as a mosaic with grout lines.
 * Each cell is the screen rectangle clipped by the bisector against every other seed.
 * The pointer carries a seed of its own and lights the cells around it.
 */
export const render: CanvasRenderFunction<VoronoiMosaicConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 100;
  let lastTime = performance.now();
  const sites: Site[] = [];
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const makeSite = (): Site => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.012 + Math.random() * 0.02;
    return {
      x: Math.random(),
      y: Math.random(),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      tone: Math.random(),
      seed: Math.random() * 1000,
    };
  };

  const syncSites = () => {
    const count = clamp(Math.round(config.cellCount), 6, 140);
    while (sites.length < count) sites.push(makeSite());
    sites.length = count;
  };

  const onMove = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = clientX - rect.left;
    pointer.ty = clientY - rect.top;
    if (!pointer.active && pointer.strength < 0.05) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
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

  // Keeps the side of the bisector between (ax, ay) and (bx, by) that is closer to a.
  const clipToward = (poly: Point[], ax: number, ay: number, bx: number, by: number): Point[] => {
    const nx = bx - ax;
    const ny = by - ay;
    const c = (nx * (ax + bx) + ny * (ay + by)) / 2;
    const out: Point[] = [];
    for (let i = 0; i < poly.length; i += 1) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      const dp = nx * p[0] + ny * p[1] - c;
      const dq = nx * q[0] + ny * q[1] - c;
      if (dp <= 0) out.push(p);
      if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
        const t = dp / (dp - dq);
        out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
      }
    }
    return out;
  };

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const speed = clamp(config.speed, 0, 2);
    time += dt * speed;
    updateSize();
    syncSites();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    for (const site of sites) {
      site.x += site.vx * dt * speed;
      site.y += site.vy * dt * speed;
      if (site.x < 0 || site.x > 1) {
        site.vx *= -1;
        site.x = clamp(site.x, 0, 1);
      }
      if (site.y < 0 || site.y > 1) {
        site.vy *= -1;
        site.y = clamp(site.y, 0, 1);
      }
    }

    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * 5);
    const follow = Math.min(1, dt * 10);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;

    const points: Array<{ x: number; y: number; tone: number; seed: number; isPointer: boolean }> = sites.map((site) => ({
      x: site.x * width,
      y: site.y * height,
      tone: site.tone,
      seed: site.seed,
      isPointer: false,
    }));
    if (config.pointerCell && pointer.strength > 0.02) {
      points.push({ x: pointer.x, y: pointer.y, tone: 0.5, seed: 0, isPointer: true });
    }

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    const a = hexToRgb(config.colorA);
    const b = hexToRgb(config.colorB);
    const hi = hexToRgb(config.highlightColor);
    const shimmer = clamp(config.shimmer, 0, 1);
    const radius = clamp(config.pointerRadius, 40, 600);
    const invR2 = 1 / (radius * radius);
    const gap = clamp(config.gap, 0, 16);
    const pad = gap + 2;
    const frame: Point[] = [
      [-pad, -pad],
      [width + pad, -pad],
      [width + pad, height + pad],
      [-pad, height + pad],
    ];

    ctx.lineJoin = 'round';
    ctx.lineWidth = gap;
    ctx.strokeStyle = config.backgroundColor;

    for (let i = 0; i < points.length; i += 1) {
      const p = points[i];
      let poly = frame;
      for (let k = 0; k < points.length && poly.length > 2; k += 1) {
        if (k === i) continue;
        poly = clipToward(poly, p.x, p.y, points[k].x, points[k].y);
      }
      if (poly.length < 3) continue;

      // Base color drifts between A and B with a slow noise wave; shimmer adds a per-cell pulse.
      const wave = valueNoise(p.x * 0.004, p.y * 0.004, time * 0.15);
      const t = clamp(p.tone * 0.45 + wave * 0.55, 0, 1);
      const pulse = 1 + shimmer * 0.35 * (valueNoise(p.seed, 0, time * 0.6) - 0.5) * 2;
      let r = (a.r + (b.r - a.r) * t) * pulse;
      let g = (a.g + (b.g - a.g) * t) * pulse;
      let bl = (a.b + (b.b - a.b) * t) * pulse;

      let glow = 0;
      if (p.isPointer) {
        glow = pointer.strength;
      } else if (pointer.strength > 0.02) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        glow = 0.6 * pointer.strength * Math.exp(-(dx * dx + dy * dy) * invR2);
      }
      if (glow > 0) {
        r += (hi.r - r) * glow;
        g += (hi.g - g) * glow;
        bl += (hi.b - bl) * glow;
      }

      ctx.fillStyle = `rgb(${clamp(r, 0, 255) | 0}, ${clamp(g, 0, 255) | 0}, ${clamp(bl, 0, 255) | 0})`;
      ctx.beginPath();
      ctx.moveTo(poly[0][0], poly[0][1]);
      for (let j = 1; j < poly.length; j += 1) ctx.lineTo(poly[j][0], poly[j][1]);
      ctx.closePath();
      ctx.fill();
      if (gap > 0) ctx.stroke();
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
