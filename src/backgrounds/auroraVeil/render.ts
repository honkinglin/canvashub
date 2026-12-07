import type { CanvasRenderFunction } from '../../types';
import type { AuroraVeilConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { valueNoise, fbm } from '../../runtime/noise';

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
}

/** The curtains are soft enough to draw at half resolution and scale up. */
const GLOW_SCALE = 2;
/** Width in low-res pixels of each vertical ray. */
const COLUMN = 2;
const SPRITE_HEIGHT = 256;

/**
 * Northern-lights curtains: each ribbon is a row of thin vertical rays hanging from a
 * wavy noise line, bright at the lower edge and fading upward, blended additively over
 * a twinkling star field.
 */
export const render: CanvasRenderFunction<AuroraVeilConfig> = (canvas, ctx, initialConfig, options) => {
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 100;
  let lastTime = performance.now();
  let stars: Star[] = [];
  let sprites: HTMLCanvasElement[] = [];
  let spriteKey = '';

  const glowCanvas = document.createElement('canvas');
  const glowCtx = glowCanvas.getContext('2d');

  const syncStars = () => {
    const count = clamp(Math.round(config.starCount), 0, 400);
    while (stars.length < count) {
      stars.push({ x: Math.random(), y: Math.random() * 0.85, size: Math.random() < 0.12 ? 1.6 : 1, phase: Math.random() * Math.PI * 2 });
    }
    stars = stars.slice(0, count);
  };

  // One vertical gradient strip per ribbon, stretched into every ray of that ribbon:
  // much cheaper than building a gradient per column.
  const buildSprites = () => {
    const key = `${config.colorA}|${config.colorB}|${config.colorC}`;
    if (key === spriteKey) return;
    spriteKey = key;
    const a = hexToRgb(config.colorA);
    const b = hexToRgb(config.colorB);
    const top = hexToRgb(config.colorC);
    sprites = [a, b, a, b, a].map((base, index) => {
      const sprite = document.createElement('canvas');
      sprite.width = 1;
      sprite.height = SPRITE_HEIGHT;
      const sctx = sprite.getContext('2d');
      if (!sctx) return sprite;
      const tint = index % 2 === 0 ? top : a;
      const gradient = sctx.createLinearGradient(0, SPRITE_HEIGHT, 0, 0);
      gradient.addColorStop(0, `rgba(${base.r}, ${base.g}, ${base.b}, 0)`);
      gradient.addColorStop(0.12, `rgba(${base.r}, ${base.g}, ${base.b}, 0.9)`);
      gradient.addColorStop(0.3, `rgba(${base.r}, ${base.g}, ${base.b}, 0.45)`);
      gradient.addColorStop(0.7, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0.18)`);
      gradient.addColorStop(1, `rgba(${tint.r}, ${tint.g}, ${tint.b}, 0)`);
      sctx.fillStyle = gradient;
      sctx.fillRect(0, 0, 1, SPRITE_HEIGHT);
      return sprite;
    });
  };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  syncStars();
  buildSprites();

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt * clamp(config.speed, 0, 2);
    updateSize();

    if (width <= 1 || height <= 1 || !glowCtx) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Stars
    ctx.fillStyle = '#ffffff';
    stars.forEach((star) => {
      ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.0015 + star.phase));
      ctx.fillRect(star.x * width, star.y * height, star.size, star.size);
    });
    ctx.globalAlpha = 1;

    const lowW = Math.max(2, Math.ceil(width / GLOW_SCALE));
    const lowH = Math.max(2, Math.ceil(height / GLOW_SCALE));
    if (glowCanvas.width !== lowW || glowCanvas.height !== lowH) {
      glowCanvas.width = lowW;
      glowCanvas.height = lowH;
    }
    glowCtx.globalCompositeOperation = 'source-over';
    glowCtx.globalAlpha = 1;
    glowCtx.clearRect(0, 0, lowW, lowH);
    glowCtx.globalCompositeOperation = 'lighter';

    const ribbons = clamp(Math.round(config.ribbons), 1, 5);
    const curtain = clamp(config.curtainHeight, 0.15, 0.8) * lowH;
    const wave = clamp(config.waviness, 0, 2) * lowH * 0.12;
    const intensity = clamp(config.intensity, 0.1, 1);
    // Noise is sampled in screen-relative units so the shape doesn't change with size.
    const unit = 1 / Math.max(lowW, 1);

    for (let r = 0; r < ribbons; r += 1) {
      const sprite = sprites[r];
      const baseY = lowH * (0.5 + 0.09 * r - 0.035 * (ribbons - 1));
      const drift = time * (0.12 + r * 0.05);
      for (let x = 0; x < lowW; x += COLUMN) {
        const u = x * unit;
        const y = baseY + (fbm(u * 2.2 + r * 9, r * 3.7, drift) - 0.5) * 2 * wave + Math.sin(u * 5 + time * 0.4 + r) * wave * 0.4;
        const h = curtain * (0.45 + 0.9 * fbm(u * 3.5 + 40 + r * 5, r * 1.3, drift * 1.4));
        // Sharp, high-frequency brightness variation reads as individual rays.
        const ray = valueNoise(u * 60 + r * 13, r * 2.1, time * 1.6);
        glowCtx.globalAlpha = intensity * (0.25 + 0.75 * ray * ray);
        glowCtx.drawImage(sprite, x, y - h, COLUMN, h * 1.08);
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';
    ctx.drawImage(glowCanvas, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
    },
    updateConfig: (newConfig) => {
      config = { ...newConfig };
      syncStars();
      buildSprites();
    },
  };
};
