import type { CanvasRenderFunction } from '../../types';
import type { SoftBokehConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

interface Light {
  /** Center, as a share of the canvas. */
  x: number;
  y: number;
  /** 0 is small and far, 1 is large and close. */
  depth: number;
  color: number;
  phase: number;
  rate: number;
  heading: number;
}

const SPRITE = 128;
/** The lights are out of focus anyway, so they are drawn small and scaled up. */
const SCALE = 3;
/** Room around a disc in its sprite for the blurred edge. */
const EDGE = 0.8;

const isDark = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
};

/** Lights far out of focus: pale discs with a slightly brighter rim that drift, swell and dim slowly. */
export const render: CanvasRenderFunction<SoftBokehConfig> = (canvas, ctx, initialConfig, options) => {
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let time = Math.random() * 100;
  const lights: Light[] = [];
  const layer = document.createElement('canvas');
  const layerCtx = layer.getContext('2d');

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const syncCount = () => {
    const count = clamp(Math.round(config.lightCount), 4, 80);
    while (lights.length < count) {
      const i = lights.length;
      lights.push({
        // Golden-ratio steps spread the lights evenly without a visible grid.
        x: (i * 0.618034 + randomBetween(-0.06, 0.06) + 1) % 1,
        y: (i * 0.381966 * 1.7 + randomBetween(-0.1, 0.1) + 1) % 1,
        depth: Math.random(),
        color: i % 3,
        phase: Math.random() * Math.PI * 2,
        rate: randomBetween(0.6, 1.3),
        heading: Math.random() * Math.PI * 2,
      });
    }
    lights.length = count;
  };

  // One disc per color, drawn once and stamped.
  const sprites = [0, 1, 2].map(() => document.createElement('canvas'));
  let spriteKey = '';
  const updateSprites = () => {
    const softness = clamp(config.softness, 0, 1);
    const colors = [config.colorA, config.colorB, config.colorC];
    const key = [...colors, softness].join();
    if (key === spriteKey) return;
    spriteKey = key;
    sprites.forEach((sprite, i) => {
      sprite.width = SPRITE;
      sprite.height = SPRITE;
      const spriteCtx = sprite.getContext('2d');
      if (!spriteCtx) return;
      const { r, g, b } = hexToRgb(colors[i]);
      const at = (alpha: number) => `rgba(${r}, ${g}, ${b}, ${alpha})`;
      const c = SPRITE / 2;
      const disc = spriteCtx.createRadialGradient(c, c, 0, c, c, c);
      const rim = EDGE * (1 - softness * 0.75);
      disc.addColorStop(0, at(0.62 + 0.3 * softness));
      disc.addColorStop(rim * 0.8, at(0.7));
      disc.addColorStop(rim, at(0.86 - 0.3 * softness));
      disc.addColorStop(rim + (1 - rim) * 0.45, at(0.24));
      disc.addColorStop(1, at(0));
      spriteCtx.fillStyle = disc;
      spriteCtx.fillRect(0, 0, SPRITE, SPRITE);
    });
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
    updateSprites();

    const dark = isDark(config.backgroundColor);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    if (layerCtx) {
      const w = Math.max(2, Math.ceil(width / SCALE));
      const h = Math.max(2, Math.ceil(height / SCALE));
      if (layer.width !== w || layer.height !== h) {
        layer.width = w;
        layer.height = h;
      }
      layerCtx.globalCompositeOperation = 'source-over';
      layerCtx.globalAlpha = 1;
      layerCtx.clearRect(0, 0, w, h);
      layerCtx.globalCompositeOperation = dark ? 'lighter' : 'source-over';

      const base = Math.sqrt(w * h) * 0.13 * clamp(config.lightSize, 0.2, 3);
      const brightness = clamp(config.brightness, 0, 1);
      const twinkle = clamp(config.twinkle, 0, 1);
      for (const light of lights) {
        const radius = base * (0.35 + 1.1 * light.depth);
        // Close lights pass faster. A slow turn keeps the paths from looking like a conveyor.
        const heading = light.heading + 0.7 * Math.sin(time * 0.05 * light.rate + light.phase);
        const step = dt * speed * (0.004 + 0.008 * light.depth);
        light.x += (Math.cos(heading) * step * h) / w;
        light.y += (Math.sin(heading) * 0.6 - 0.35) * step;
        const mx = radius / w;
        const my = radius / h;
        if (light.x < -mx) light.x = 1 + mx;
        else if (light.x > 1 + mx) light.x = -mx;
        if (light.y < -my) light.y = 1 + my;
        else if (light.y > 1 + my) light.y = -my;

        const wave = 0.5 + 0.5 * Math.sin(time * 0.45 * light.rate + light.phase);
        // Larger lights are spread thinner.
        const alpha = brightness * (0.85 - 0.5 * light.depth) * (1 - twinkle * wave);
        if (alpha <= 0.004) continue;
        const swell = radius * (1 + 0.06 * Math.sin(time * 0.3 * light.rate + light.phase * 2));
        layerCtx.globalAlpha = alpha;
        layerCtx.drawImage(sprites[light.color], light.x * w - swell, light.y * h - swell, swell * 2, swell * 2);
      }

      ctx.globalCompositeOperation = dark ? 'lighter' : 'multiply';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(layer, 0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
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
