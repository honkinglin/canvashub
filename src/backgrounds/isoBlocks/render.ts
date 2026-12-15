import type { CanvasRenderFunction } from '../../types';
import type { IsoBlocksConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { fbm } from '../../runtime/noise';

/**
 * An isometric field of square columns whose heights follow a drifting noise terrain.
 * Columns are drawn back to front, row by row, so nearer ones cover the ones behind.
 * The pointer lifts (or sinks) the columns around it.
 */
export const render: CanvasRenderFunction<IsoBlocksConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 50;
  let lastTime = performance.now();
  let lift = new Map<number, number>();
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

  const rgb = (r: number, g: number, b: number) => `rgb(${r | 0}, ${g | 0}, ${b | 0})`;

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt * clamp(config.speed, 0, 2) * 0.3;
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // A tile's top is a diamond 2s wide and s tall; column (i, j) sits at u = i - j, v = i + j.
    const s = clamp(config.tileSize, 20, 100) / 2;
    const maxHeight = clamp(config.maxHeight, 0, 240);
    const steps = clamp(Math.round(config.heightSteps), 0, 12);
    const scale = clamp(config.noiseScale, 0.2, 4) * 0.09;
    const shade = clamp(config.sideShade, 0.1, 0.9);
    const liftAmount = clamp(config.pointerLift, -120, 200);
    const radius = clamp(config.pointerRadius, 40, 500);
    const invR2 = 1 / (radius * radius);
    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * 4);
    const ease = Math.min(1, dt * 8);
    const low = hexToRgb(config.lowColor);
    const high = hexToRgb(config.highColor);
    const bg = hexToRgb(config.backgroundColor);
    const edge = clamp(config.edgeOpacity, 0, 1);
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(${bg.r}, ${bg.g}, ${bg.b}, ${edge})`;

    const cx = width / 2;
    const top = -s;
    const uMax = Math.ceil(width / 2 / s) + 2;
    const vMin = -2;
    const vMax = Math.ceil(((height + Math.max(0, -liftAmount) + s) * 2) / s) + 2;
    const nextLift = new Map<number, number>();

    for (let v = vMin; v <= vMax; v += 1) {
      const baseY = top + (v * s) / 2;
      for (let u = -uMax; u <= uMax; u += 1) {
        if ((u + v) & 1) continue;
        const i = (u + v) / 2;
        const j = (v - u) / 2;
        const x = cx + u * s;

        let t = fbm(i * scale + time, j * scale - time * 0.6, time * 0.5);
        t = clamp((t - 0.2) / 0.6, 0, 1);
        if (steps > 0) t = Math.round(t * steps) / steps;
        let h = t * maxHeight;

        // Pointer lift, eased per column so it settles smoothly.
        const key = (u + 4096) * 8192 + (v + 4096);
        const dx = x - pointer.x;
        const dy = baseY - pointer.y;
        const target = liftAmount * pointer.strength * Math.exp(-(dx * dx + dy * dy) * invR2);
        const current = lift.get(key) ?? 0;
        const eased = current + (target - current) * ease;
        if (Math.abs(eased) > 0.1) nextLift.set(key, eased);
        h = Math.max(0, h + eased);

        const y = baseY - h;
        if (y - s / 2 > height || x + s < 0 || x - s > width) continue;

        const k = clamp(h / Math.max(1, maxHeight + Math.max(0, liftAmount)), 0, 1);
        const r = low.r + (high.r - low.r) * k;
        const g = low.g + (high.g - low.g) * k;
        const b = low.b + (high.b - low.b) * k;
        const bottom = baseY;

        // Left face.
        ctx.fillStyle = rgb(r * (1 - shade * 0.6), g * (1 - shade * 0.6), b * (1 - shade * 0.6));
        ctx.beginPath();
        ctx.moveTo(x - s, y);
        ctx.lineTo(x, y + s / 2);
        ctx.lineTo(x, bottom + s / 2);
        ctx.lineTo(x - s, bottom);
        ctx.closePath();
        ctx.fill();

        // Right face.
        ctx.fillStyle = rgb(r * (1 - shade), g * (1 - shade), b * (1 - shade));
        ctx.beginPath();
        ctx.moveTo(x + s, y);
        ctx.lineTo(x, y + s / 2);
        ctx.lineTo(x, bottom + s / 2);
        ctx.lineTo(x + s, bottom);
        ctx.closePath();
        ctx.fill();

        // Top face.
        ctx.fillStyle = rgb(r, g, b);
        ctx.beginPath();
        ctx.moveTo(x, y - s / 2);
        ctx.lineTo(x + s, y);
        ctx.lineTo(x, y + s / 2);
        ctx.lineTo(x - s, y);
        ctx.closePath();
        ctx.fill();
        if (edge > 0) ctx.stroke();
      }
    }
    lift = nextLift;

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
