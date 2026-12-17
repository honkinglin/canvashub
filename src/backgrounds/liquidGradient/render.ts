import type { CanvasRenderFunction } from '../../types';
import type { LiquidGradientConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb, type Rgb } from '../../runtime/color';
import { fbm } from '../../runtime/noise';

// One sample per `cell` css pixels (at least CELL, more on big screens to cap the work);
// the small buffer is scaled up smoothly, so the gradient stays soft.
const CELL = 8;
const MAX_SAMPLES = 18000;

/**
 * A slowly flowing gradient: domain-warped noise mapped onto four colors, like poured paint.
 * The pointer stirs a soft whirlpool into the flow.
 */
export const render: CanvasRenderFunction<LiquidGradientConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 50;
  let lastTime = performance.now();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 };

  const buffer = document.createElement('canvas');
  const bufferCtx = buffer.getContext('2d');
  let image: ImageData | null = null;
  let cell = CELL;

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
    cell = Math.max(CELL, Math.sqrt((width * height) / MAX_SAMPLES));
    const cols = Math.max(2, Math.ceil(width / cell) + 1);
    const rows = Math.max(2, Math.ceil(height / cell) + 1);
    if (buffer.width !== cols || buffer.height !== rows || !image) {
      buffer.width = cols;
      buffer.height = rows;
      image = bufferCtx ? bufferCtx.createImageData(cols, rows) : null;
    }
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

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const speed = clamp(config.speed, 0, 2);
    time += dt * speed;
    updateSize();

    if (width <= 1 || height <= 1 || !image || !bufferCtx) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * 3);
    const follow = Math.min(1, dt * 6);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;

    const stops: Rgb[] = [
      hexToRgb(config.backgroundColor),
      hexToRgb(config.colorA),
      hexToRgb(config.colorB),
      hexToRgb(config.colorC),
    ];
    // Noise units per css pixel: larger screens show more of the pattern, not a stretched copy.
    const freq = 1 / (clamp(config.scale, 0.3, 3) * 420);
    const warp = clamp(config.warp, 0, 2.5);
    const swirl = clamp(config.pointerSwirl, 0, 2) * pointer.strength * 2.2;
    const radius = clamp(config.pointerRadius, 60, 600);
    const invR2 = 1 / (radius * radius);
    const t = time * 0.18;

    const { data, width: cols, height: rows } = image;
    let index = 0;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        let px = col * cell;
        let py = row * cell;
        if (swirl > 0.001) {
          // Rotate the sample point around the pointer, more strongly near its center.
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const angle = swirl * Math.exp(-(dx * dx + dy * dy) * invR2);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          px = pointer.x + dx * cos - dy * sin;
          py = pointer.y + dx * sin + dy * cos;
        }
        const x = px * freq;
        const y = py * freq;
        // Domain warping: the noise is sampled at a point pushed around by more noise.
        const qx = fbm(x, y, t) - 0.5;
        const qy = fbm(x + 5.2, y + 1.3, t) - 0.5;
        const v = fbm(x + warp * 2.4 * qx, y + warp * 2.4 * qy, t * 0.7 + 3.1);
        // Stretch the noise's narrow middle range across the whole palette.
        const s = clamp((v - 0.22) / 0.56, 0, 1) * 3;
        const k = Math.min(2, Math.floor(s));
        const f = s - k;
        const e = f * f * (3 - 2 * f);
        const a = stops[k];
        const b = stops[k + 1];
        data[index] = a.r + (b.r - a.r) * e;
        data[index + 1] = a.g + (b.g - a.g) * e;
        data[index + 2] = a.b + (b.b - a.b) * e;
        data[index + 3] = 255;
        index += 4;
      }
    }
    bufferCtx.putImageData(image, 0, 0);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(buffer, 0, 0, cols * cell, rows * cell);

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
