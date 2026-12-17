import type { CanvasRenderFunction } from '../../types';
import type { SilkWavesConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

interface Layer {
  phase: number;
  freqA: number;
  freqB: number;
  drift: number;
  shift: number;
}

const STEP = 12;
const STRANDS = 18;

/**
 * Translucent ribbons of gradient color stacked across the screen, rippling like silk.
 * Each ribbon has its own wave and color offset; a thin sheen runs along its upper edge.
 */
export const render: CanvasRenderFunction<SilkWavesConfig> = (canvas, ctx, initialConfig, options) => {
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let time = Math.random() * 100;
  let lastTime = performance.now();
  const layers: Layer[] = [];

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const syncLayers = () => {
    const count = clamp(Math.round(config.layers), 2, 12);
    while (layers.length < count) {
      layers.push({
        phase: Math.random() * Math.PI * 2,
        freqA: 0.8 + Math.random() * 0.9,
        freqB: 1.6 + Math.random() * 1.4,
        drift: 0.6 + Math.random() * 0.8,
        shift: Math.random(),
      });
    }
    layers.length = count;
  };

  const rgba = (hex: string, alpha: number) => {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const edge = (layer: Layer, x: number, base: number, amp: number, offset: number) => {
    const u = (x / Math.max(1, width)) * Math.PI * 2;
    return (
      base +
      amp *
        (Math.sin(u * layer.freqA + time * layer.drift + layer.phase + offset) * 0.65 +
          Math.sin(u * layer.freqB - time * layer.drift * 0.7 + layer.phase * 1.7 + offset * 1.3) * 0.35)
    );
  };

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt * clamp(config.speed, 0, 2);
    updateSize();
    syncLayers();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    const count = layers.length;
    const amp = clamp(config.amplitude, 0, 1) * height * 0.14;
    const thickness = height * 0.2;
    const opacity = clamp(config.opacity, 0.05, 0.9);
    const sheen = clamp(config.sheen, 0, 1);
    const colors = [config.colorA, config.colorB, config.colorC];

    for (let i = 0; i < count; i += 1) {
      const layer = layers[i];
      const base = height * (0.18 + (0.66 * i) / Math.max(1, count - 1));
      // The ribbon's color band slides slowly sideways, each layer at its own offset.
      const slide = ((layer.shift + time * 0.03 * layer.drift) % 1) * width;
      const gradient = ctx.createLinearGradient(-width + slide, 0, width + slide, 0);
      gradient.addColorStop(0, colors[i % 3]);
      gradient.addColorStop(0.33, colors[(i + 1) % 3]);
      gradient.addColorStop(0.66, colors[(i + 2) % 3]);
      gradient.addColorStop(1, colors[i % 3]);

      // A faint body, then fine strands from the upper edge to the lower one, fading as they go.
      ctx.beginPath();
      ctx.moveTo(-STEP, edge(layer, -STEP, base, amp, 0));
      for (let x = 0; x <= width + STEP; x += STEP) ctx.lineTo(x, edge(layer, x, base, amp, 0));
      for (let x = width + STEP; x >= -STEP; x -= STEP) ctx.lineTo(x, edge(layer, x, base + thickness, amp * 1.25, 0.9));
      ctx.closePath();
      ctx.globalAlpha = opacity * 0.35;
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1;
      for (let k = 1; k <= STRANDS; k += 1) {
        const f = k / STRANDS;
        ctx.globalAlpha = opacity * (1 - f) ** 1.6;
        ctx.beginPath();
        for (let x = -STEP; x <= width + STEP; x += STEP) {
          const top = edge(layer, x, base, amp, 0);
          const bottom = edge(layer, x, base + thickness, amp * 1.25, 0.9);
          const y = top + (bottom - top) * f;
          if (x === -STEP) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (sheen > 0) {
        ctx.beginPath();
        ctx.moveTo(-STEP, edge(layer, -STEP, base, amp, 0));
        for (let x = 0; x <= width + STEP; x += STEP) ctx.lineTo(x, edge(layer, x, base, amp, 0));
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = rgba(colors[(i + 1) % 3], 0.25 + sheen * 0.6);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
    },
    updateConfig: (newConfig) => {
      config = { ...newConfig };
    },
  };
};
