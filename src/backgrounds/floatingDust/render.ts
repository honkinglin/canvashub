import type { CanvasRenderFunction } from '../../types';
import type { FloatingDustConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { valueNoise } from '../../runtime/noise';

interface Mote {
  /** Position as a share of the canvas. */
  x: number;
  y: number;
  /** -1 is far behind the focus, 0 in focus, 1 right in front of the viewer. */
  depth: number;
  size: number;
  phase: number;
  spin: number;
}

const SPRITE = 64;
/** The beam is one soft shape, kept small and scaled up. */
const BEAM_SCALE = 8;

const isDark = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
};

/** Dust in a shaft of sunlight: motes wander on slow air, glint as they turn and fade in the shade. */
export const render: CanvasRenderFunction<FloatingDustConfig> = (canvas, ctx, initialConfig, options) => {
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let time = Math.random() * 100;
  const motes: Mote[] = [];

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const syncCount = () => {
    const count = clamp(Math.round(config.dustCount), 10, 600);
    while (motes.length < count) {
      // Most motes are near the focus; a few are close to the lens and large.
      const depth = Math.random() < 0.09 ? randomBetween(0.55, 1) : randomBetween(-1, 0.4);
      motes.push({ x: Math.random(), y: Math.random(), depth, size: randomBetween(0.6, 1.4), phase: Math.random() * Math.PI * 2, spin: randomBetween(0.5, 1.6) });
    }
    motes.length = count;
  };

  // --- Beam ----------------------------------------------------------------------------------
  /** How lit a point is, 0 to 1: two shafts side by side, wider and weaker further down. */
  const lightAt = (x: number, y: number) => {
    const angle = (clamp(config.beamAngle, -70, 70) * Math.PI) / 180;
    // Distance from the line through the top of the window, measured in canvas heights.
    const ratio = width / height;
    const px = (x - 0.5) * ratio + Math.sin(angle) * 0.5;
    const across = px * Math.cos(angle) - y * Math.sin(angle);
    const spread = (0.2 + 0.16 * y) * clamp(config.beamWidth, 0.3, 3);
    const main = Math.exp(-(((across + spread * 0.35) / spread) ** 2));
    const side = Math.exp(-(((across - spread * 1.7) / (spread * 0.45)) ** 2)) * 0.55;
    return Math.min(1, main + side) * (1 - 0.55 * y);
  };

  const beam = document.createElement('canvas');
  let beamKey = '';
  const updateBeam = () => {
    const w = Math.max(2, Math.ceil(width / BEAM_SCALE));
    const h = Math.max(2, Math.ceil(height / BEAM_SCALE));
    const key = [w, h, config.lightColor, config.beamAngle, config.beamWidth].join();
    if (key === beamKey) return;
    beamKey = key;
    beam.width = w;
    beam.height = h;
    const beamCtx = beam.getContext('2d');
    if (!beamCtx) return;
    const { r, g, b } = hexToRgb(config.lightColor);
    const image = beamCtx.createImageData(w, h);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        image.data[i] = r;
        image.data[i + 1] = g;
        image.data[i + 2] = b;
        // Random rounding keeps the faint end of the beam from breaking into steps.
        image.data[i + 3] = lightAt(x / (w - 1), y / (h - 1)) * 255 + Math.random() - 0.5;
      }
    }
    beamCtx.putImageData(image, 0, 0);
  };

  // --- Dust ----------------------------------------------------------------------------------
  // A sharp grain and a wide blurred one, stamped instead of drawn per mote.
  const sharp = document.createElement('canvas');
  const blurred = document.createElement('canvas');
  let spriteColor = '';
  const updateSprites = () => {
    if (spriteColor === config.dustColor) return;
    spriteColor = config.dustColor;
    const { r, g, b } = hexToRgb(spriteColor);
    const at = (alpha: number) => `rgba(${r}, ${g}, ${b}, ${alpha})`;
    const paint = (sprite: HTMLCanvasElement, stops: [number, number][]) => {
      sprite.width = SPRITE;
      sprite.height = SPRITE;
      const spriteCtx = sprite.getContext('2d');
      if (!spriteCtx) return;
      const c = SPRITE / 2;
      const gradient = spriteCtx.createRadialGradient(c, c, 0, c, c, c);
      for (const [stop, alpha] of stops) gradient.addColorStop(stop, at(alpha));
      spriteCtx.fillStyle = gradient;
      spriteCtx.fillRect(0, 0, SPRITE, SPRITE);
    };
    paint(sharp, [[0, 1], [0.3, 0.9], [0.5, 0.28], [1, 0]]);
    paint(blurred, [[0, 0.5], [0.6, 0.42], [0.8, 0.2], [1, 0]]);
  };

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const speed = clamp(config.speed, 0, 3);
    time += dt * speed;
    syncCount();
    updateBeam();
    updateSprites();

    const dark = isDark(config.backgroundColor);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = clamp(config.beam, 0, 1) * (0.94 + 0.06 * Math.sin(time * 0.4));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'low';
    ctx.drawImage(beam, 0, 0, width, height);

    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
    const size = clamp(config.dustSize, 0.3, 4);
    const sparkle = clamp(config.sparkle, 0, 1);
    const blur = clamp(config.depthBlur, 0, 1);
    for (const mote of motes) {
      const near = (mote.depth + 1) / 2;
      const pace = dt * speed * (5 + 16 * near);
      // Neighbors share the same air, so they drift together for a while.
      const angle = valueNoise(mote.x * 2.4 + mote.depth, mote.y * 2.4, time * 0.06) * Math.PI * 4;
      mote.x += ((Math.cos(angle) + 0.25) * pace) / width;
      mote.y += ((Math.sin(angle) * 0.7 + 0.12) * pace) / height;
      if (mote.x < -0.03) mote.x += 1.06;
      else if (mote.x > 1.03) mote.x -= 1.06;
      if (mote.y < -0.03) mote.y += 1.06;
      else if (mote.y > 1.03) mote.y -= 1.06;

      const lit = 0.14 + 0.86 * lightAt(mote.x, mote.y);
      const turn = Math.sin(time * mote.spin * 1.4 + mote.phase);
      const glint = 1 - sparkle * (0.5 - 0.5 * turn);
      const away = Math.abs(mote.depth) * blur;
      const close = mote.depth > 0.5;
      const radius = size * mote.size * (1.8 + 2.4 * near) * (1 + away * (close ? 7 : 1.2));
      ctx.globalAlpha = clamp(lit * glint * (close ? 0.32 : 1 - 0.55 * away), 0, 1);
      ctx.drawImage(close && blur > 0.2 ? blurred : sharp, mote.x * width - radius, mote.y * height - radius, radius * 2, radius * 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => cancelAnimationFrame(animationId),
    updateConfig: (newConfig) => {
      config = { ...newConfig };
    },
  };
};
