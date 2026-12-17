import type { CanvasRenderFunction } from '../../types';
import type { NebulaConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { fbm, valueNoise } from '../../runtime/noise';

interface Star {
  x: number;
  y: number;
  size: number;
  depth: number;
  phase: number;
  rate: number;
}

// One cloud sample per `cell` css pixels (at least CELL, more on big screens to cap the work), scaled up smoothly.
const CELL = 6;
const MAX_SAMPLES = 24000;

/**
 * Slow clouds of interstellar dust with brighter glowing pockets, over a twinkling star field.
 * Moving the pointer shifts the layers by depth, stars more than the cloud.
 */
export const render: CanvasRenderFunction<NebulaConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 50;
  let lastTime = performance.now();
  const stars: Star[] = [];
  // Pointer position relative to the center, -1..1, eased.
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  const buffer = document.createElement('canvas');
  const bufferCtx = buffer.getContext('2d');
  let image: ImageData | null = null;
  let cell = CELL;
  let frame = 0;

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
    cell = Math.max(CELL, Math.sqrt((width * height) / MAX_SAMPLES));
    const cols = Math.max(2, Math.ceil(width / cell) + 3);
    const rows = Math.max(2, Math.ceil(height / cell) + 3);
    if (buffer.width !== cols || buffer.height !== rows || !image) {
      buffer.width = cols;
      buffer.height = rows;
      image = bufferCtx ? bufferCtx.createImageData(cols, rows) : null;
      frame = 0; // A resized buffer is blank, so fill it on this frame.
    }
  };

  const syncStars = () => {
    const count = clamp(Math.round(config.starCount), 0, 1000);
    while (stars.length < count) {
      const depth = Math.random();
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: 0.4 + depth * depth * 1.4,
        depth,
        phase: Math.random() * Math.PI * 2,
        rate: 0.6 + Math.random() * 2.2,
      });
    }
    stars.length = count;
  };

  const onMove = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    pointer.tx = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    pointer.ty = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  };
  const onMouseMove = (event: MouseEvent) => onMove(event.clientX, event.clientY);
  const onTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) onMove(touch.clientX, touch.clientY);
  };
  const onLeave = () => {
    pointer.tx = 0;
    pointer.ty = 0;
  };

  pointerTarget.addEventListener('mousemove', onMouseMove, { passive: true });
  pointerTarget.addEventListener('touchmove', onTouchMove, { passive: true });
  pointerTarget.addEventListener('mouseleave', onLeave);
  pointerTarget.addEventListener('touchend', onLeave);

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt * clamp(config.speed, 0, 2);
    updateSize();
    syncStars();

    if (width <= 1 || height <= 1 || !image || !bufferCtx) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const ease = Math.min(1, dt * 2.5);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    const parallax = clamp(config.parallax, 0, 80);

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Cloud layer, drawn into a small buffer with alpha.
    const dust = hexToRgb(config.dustColor);
    const glow = hexToRgb(config.glowColor);
    const density = clamp(config.density, 0, 1);
    const low = 0.62 - density * 0.42;
    const freq = 1 / (clamp(config.scale, 0.3, 3) * 330);
    const t = time * 0.12;
    const { data, width: cols, height: rows } = image;
    // The dust moves slowly, so it is sampled every other frame; parallax still moves every frame.
    if (frame % 2 === 0) {
      let index = 0;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = (col - 1) * cell * freq;
          const y = (row - 1) * cell * freq;
          const qx = fbm(x + 1.7, y + 9.2, t) - 0.5;
          const qy = fbm(x + 8.3, y + 2.8, t) - 0.5;
          const wx = x + qx * 2.2;
          const wy = y + qy * 2.2;
          // Two finer octaves add the wispy filaments a plain cloud lacks.
          const n =
            fbm(wx, wy, t * 0.8 + 4) * 0.78 +
            valueNoise(wx * 4.3 + 11, wy * 4.3 + 5, t) * 0.15 +
            valueNoise(wx * 9.1 + 3, wy * 9.1 + 17, t) * 0.07;
          const c = clamp((n - low) / 0.22, 0, 1);
          const cloud = c * c * (3 - 2 * c);
          // Bright pockets come from a slower, broader noise inside the dust.
          const g = clamp((fbm(x * 0.7 + 13, y * 0.7 + 7, t * 0.6) - 0.52) / 0.2, 0, 1) * clamp((n - low - 0.05) / 0.2, 0, 1);
          const mix = g * g;
          const lift = 0.5 + cloud * 0.25 + g * 0.55;
          data[index] = Math.min(255, (dust.r + (glow.r - dust.r) * mix) * lift);
          data[index + 1] = Math.min(255, (dust.g + (glow.g - dust.g) * mix) * lift);
          data[index + 2] = Math.min(255, (dust.b + (glow.b - dust.b) * mix) * lift);
          data[index + 3] = cloud * 235;
          index += 4;
        }
      }
      bufferCtx.putImageData(image, 0, 0);
    }
    frame += 1;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';
    const cloudShiftX = -pointer.x * parallax * 0.35;
    const cloudShiftY = -pointer.y * parallax * 0.35;
    ctx.drawImage(buffer, -cell + cloudShiftX, -cell + cloudShiftY, cols * cell, rows * cell);

    // Stars, the near ones moving most with the pointer.
    const star = hexToRgb(config.starColor);
    const twinkle = clamp(config.twinkle, 0, 1);
    ctx.fillStyle = `rgb(${star.r}, ${star.g}, ${star.b})`;
    for (const s of stars) {
      const shift = parallax * (0.3 + s.depth);
      let x = s.x * width - pointer.x * shift;
      let y = s.y * height - pointer.y * shift;
      x = ((x % width) + width) % width;
      y = ((y % height) + height) % height;
      const flicker = 1 - twinkle * 0.5 * (1 + Math.sin(now * 0.001 * s.rate + s.phase));
      ctx.globalAlpha = (0.35 + s.depth * 0.65) * flicker;
      const size = s.size;
      if (size > 1.2) {
        ctx.beginPath();
        ctx.arc(x, y, size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
    ctx.globalAlpha = 1;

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
