import type { CanvasRenderFunction } from '../../types';
import type { MeshGlowConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

interface Blob {
  phaseX: number;
  phaseY: number;
  freqX: number;
  freqY: number;
  x: number;
  y: number;
}

const GRAIN_SIZE = 160;
/** Blobs are soft enough to draw at 1/6 resolution and scale up without visible loss. */
const GLOW_SCALE = 6;

const makeBlob = (): Blob => ({
  phaseX: Math.random() * Math.PI * 2,
  phaseY: Math.random() * Math.PI * 2,
  freqX: 0.13 + Math.random() * 0.17,
  freqY: 0.11 + Math.random() * 0.15,
  x: 0.5,
  y: 0.5,
});

const isDark = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
};

/**
 * Large soft color blobs drifting on slow Lissajous paths, blended additively on dark
 * backgrounds (multiplied on light ones), with a light film grain on top.
 */
export const render: CanvasRenderFunction<MeshGlowConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 100;
  let lastTime = performance.now();
  const blobs: Blob[] = [];
  const pointer = { x: 0.5, y: 0.5, active: false, weight: 0 };

  // Black and white speckles with random alpha: brightens and darkens about equally, so
  // plain source-over blending adds texture without shifting the overall tone.
  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = GRAIN_SIZE;
  grainCanvas.height = GRAIN_SIZE;
  const grainCtx = grainCanvas.getContext('2d');
  if (grainCtx) {
    const image = grainCtx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
    for (let i = 0; i < image.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = Math.random() * 255;
    }
    grainCtx.putImageData(image, 0, 0);
  }
  const glowCanvas = document.createElement('canvas');
  const glowCtx = glowCanvas.getContext('2d');
  const grainPattern = ctx.createPattern(grainCanvas, 'repeat');

  const syncBlobs = () => {
    const count = clamp(Math.round(config.blobCount), 2, 9);
    while (blobs.length < count) blobs.push(makeBlob());
    blobs.length = count;
  };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const onMove = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = clamp((clientX - rect.left) / Math.max(1, width), 0, 1);
    pointer.y = clamp((clientY - rect.top) / Math.max(1, height), 0, 1);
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

  syncBlobs();

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt * clamp(config.speed, 0, 3);
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const dark = isDark(config.backgroundColor);
    const colors = [config.colorA, config.colorB, config.colorC, config.colorD].map(hexToRgb);
    const intensity = clamp(config.intensity, 0.1, 1);
    const pull = clamp(config.pointerPull, 0, 1);
    const radius = Math.max(width, height) * clamp(config.blobSize, 0.2, 1);
    pointer.weight += ((pointer.active ? 1 : 0) - pointer.weight) * Math.min(1, dt * 3);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    if (glowCtx) {
      const lowW = Math.max(2, Math.ceil(width / GLOW_SCALE));
      const lowH = Math.max(2, Math.ceil(height / GLOW_SCALE));
      if (glowCanvas.width !== lowW || glowCanvas.height !== lowH) {
        glowCanvas.width = lowW;
        glowCanvas.height = lowH;
      }
      glowCtx.globalCompositeOperation = 'source-over';
      glowCtx.clearRect(0, 0, lowW, lowH);
      glowCtx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      const lowRadius = radius / GLOW_SCALE;

      blobs.forEach((blob, index) => {
        const baseX = 0.5 + 0.42 * Math.sin(time * blob.freqX * 2 + blob.phaseX);
        const baseY = 0.5 + 0.36 * Math.cos(time * blob.freqY * 2 + blob.phaseY);
        // Each blob is pulled a little less than the previous one, so they trail the pointer.
        const share = pull * pointer.weight * (1 - index / (blobs.length + 1));
        const targetX = baseX + (pointer.x - baseX) * share;
        const targetY = baseY + (pointer.y - baseY) * share;
        blob.x += (targetX - blob.x) * Math.min(1, dt * 2.5);
        blob.y += (targetY - blob.y) * Math.min(1, dt * 2.5);

        const { r, g, b } = colors[index % colors.length];
        const x = blob.x * lowW;
        const y = blob.y * lowH;
        const gradient = glowCtx.createRadialGradient(x, y, 0, x, y, lowRadius);
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${intensity})`);
        gradient.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${intensity * 0.45})`);
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        glowCtx.fillStyle = gradient;
        glowCtx.fillRect(0, 0, lowW, lowH);
      });

      ctx.globalCompositeOperation = dark ? 'lighter' : 'multiply';
      ctx.imageSmoothingEnabled = true;
      // Bilinear is indistinguishable from 'high' on soft gradients and about 4x cheaper.
      ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(glowCanvas, 0, 0, width, height);
    }

    const grain = clamp(config.grain, 0, 0.2);
    if (grain > 0 && grainPattern) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = grain * 2;
      ctx.save();
      ctx.translate(Math.random() * GRAIN_SIZE, Math.random() * GRAIN_SIZE);
      ctx.fillStyle = grainPattern;
      ctx.fillRect(-GRAIN_SIZE, -GRAIN_SIZE, width + GRAIN_SIZE, height + GRAIN_SIZE);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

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
      syncBlobs();
    },
  };
};
