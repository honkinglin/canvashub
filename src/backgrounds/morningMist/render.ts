import type { CanvasRenderFunction } from '../../types';
import type { MorningMistConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { fbm } from '../../runtime/noise';

const TEXTURE_W = 256;
const TEXTURE_H = 96;
const TEXTURES = 3;
/** Copies side by side in one texture, so a veil is a single stretch of it without a seam. */
const REPEATS = 4;
/** Mist has no edges, so it is put together small and scaled up. */
const SCALE = 4;
const GRAIN_SIZE = 128;

const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Veils of mist over a soft sun. Each veil is a noise texture that repeats sideways, stretched wide
 * and carried along at its own pace; where veils cross, the mist seems to gather and thin out.
 */
export const render: CanvasRenderFunction<MorningMistConfig> = (canvas, ctx, initialConfig, options) => {
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let time = Math.random() * 200;
  const seed = Math.random() * 500;
  const layer = document.createElement('canvas');
  const layerCtx = layer.getContext('2d');

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  // --- Textures ------------------------------------------------------------------------------
  // Only the thickness is noise; the color is filled in when it changes.
  const thickness = Array.from({ length: TEXTURES }, (_, index) => {
    const data = new Uint8ClampedArray(TEXTURE_W * TEXTURE_H);
    for (let x = 0; x < TEXTURE_W; x += 1) {
      // Walking round a circle in the noise brings the right edge back to the left one.
      const angle = (x / TEXTURE_W) * Math.PI * 2;
      const nx = seed + index * 40 + Math.cos(angle) * 1.05;
      const nz = seed + Math.sin(angle) * 1.05;
      for (let y = 0; y < TEXTURE_H; y += 1) {
        const v = y / (TEXTURE_H - 1);
        const bend = fbm(nx * 0.8 + 9, v * 1.6, nz * 0.8) - 0.5;
        const noise = fbm(nx + bend * 0.5, v * 4.2 + bend * 1.6 + index * 7, nz);
        // Fades out above and below, so a veil never shows where it ends.
        const envelope = smooth(0, 0.45, v) * (1 - smooth(0.6, 1, v));
        data[y * TEXTURE_W + x] = 255 * smooth(0.28, 0.78, noise) * envelope;
      }
    }
    return data;
  });
  const textures = thickness.map(() => {
    const texture = document.createElement('canvas');
    texture.width = TEXTURE_W * REPEATS;
    texture.height = TEXTURE_H;
    return texture;
  });
  let textureColor = '';
  const updateTextures = () => {
    if (textureColor === config.mistColor) return;
    textureColor = config.mistColor;
    const { r, g, b } = hexToRgb(textureColor);
    textures.forEach((texture, index) => {
      const textureCtx = texture.getContext('2d');
      if (!textureCtx) return;
      const image = textureCtx.createImageData(TEXTURE_W, TEXTURE_H);
      for (let i = 0; i < thickness[index].length; i += 1) {
        image.data[i * 4] = r;
        image.data[i * 4 + 1] = g;
        image.data[i * 4 + 2] = b;
        image.data[i * 4 + 3] = thickness[index][i];
      }
      for (let copy = 0; copy < REPEATS; copy += 1) textureCtx.putImageData(image, copy * TEXTURE_W, 0);
    });
  };

  // Faint grain hides the steps a slow gradient shows on 8-bit screens.
  const grain = document.createElement('canvas');
  grain.width = GRAIN_SIZE;
  grain.height = GRAIN_SIZE;
  const grainCtx = grain.getContext('2d');
  if (grainCtx) {
    const image = grainCtx.createImageData(GRAIN_SIZE, GRAIN_SIZE);
    for (let i = 0; i < image.data.length; i += 4) {
      image.data.fill(Math.random() < 0.5 ? 0 : 255, i, i + 3);
      image.data[i + 3] = Math.random() * 9;
    }
    grainCtx.putImageData(image, 0, 0);
  }
  const grainPattern = ctx.createPattern(grain, 'repeat');

  const drawSun = (target: CanvasRenderingContext2D, w: number, h: number) => {
    const strength = clamp(config.sun, 0, 1);
    if (strength <= 0) return;
    const { r, g, b } = hexToRgb(config.sunColor);
    const x = w * clamp(config.sunX, 0, 1);
    const y = h * 0.36;
    const radius = Math.max(w, h) * 0.62;
    const breath = strength * (0.94 + 0.06 * Math.sin(time * 0.25));
    const light = target.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${breath})`);
    light.addColorStop(0.09, `rgba(${r}, ${g}, ${b}, ${breath * 0.72})`);
    light.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, ${breath * 0.32})`);
    light.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, ${breath * 0.09})`);
    light.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    target.fillStyle = light;
    target.fillRect(0, 0, w, h);
  };

  const drawVeils = (target: CanvasRenderingContext2D, w: number, h: number) => {
    const count = clamp(Math.round(config.layers), 1, 8);
    const density = clamp(config.density, 0, 1);
    const reach = clamp(config.mistHeight, 0.2, 1);
    const stretch = clamp(config.scale, 0.4, 3);
    for (let i = 0; i < count; i += 1) {
      // 0 is the farthest veil: higher up, thinner and slower.
      const near = count === 1 ? 1 : i / (count - 1);
      const period = Math.max(w, h) * (1.25 + 0.7 * near) * stretch;
      const tall = h * (0.5 + 0.35 * near);
      const middle = h * (1 - reach * (1 - near) * 0.95 - 0.04) + h * 0.03 * Math.sin(time * 0.11 + i * 2.1);
      const drift = time * w * (0.006 + 0.012 * near) * (i % 3 === 1 ? -0.6 : 1);
      const start = ((((i * 0.37 - drift / period) % 1) + 1) % 1) * TEXTURE_W;
      target.globalAlpha = density * (0.62 + 0.38 * near) * (0.86 + 0.14 * Math.sin(time * 0.17 + i * 1.7));
      target.drawImage(textures[i % TEXTURES], start, 0, (w / period) * TEXTURE_W, TEXTURE_H, 0, middle - tall / 2, w, tall);
    }
    target.globalAlpha = 1;
  };

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    time += dt * clamp(config.speed, 0, 4);
    updateTextures();

    if (layerCtx) {
      const w = Math.max(2, Math.ceil(width / SCALE));
      const h = Math.max(2, Math.ceil(height / SCALE));
      if (layer.width !== w || layer.height !== h) {
        layer.width = w;
        layer.height = h;
      }
      layerCtx.globalAlpha = 1;
      layerCtx.fillStyle = config.backgroundColor;
      layerCtx.fillRect(0, 0, w, h);
      drawSun(layerCtx, w, h);
      drawVeils(layerCtx, w, h);
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(layer, 0, 0, width, height);
    }
    if (grainPattern) {
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, width, height);
    }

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
