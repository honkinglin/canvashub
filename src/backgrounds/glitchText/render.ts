import type { CanvasRenderFunction } from '../../types';
import type { GlitchTextConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';

interface Band {
  y: number;
  height: number;
  /** Sideways shift in [-1, 1], scaled by how disturbed the band is. */
  shift: number;
  split: number;
}

interface Bar {
  x: number;
  band: number;
  width: number;
  offset: number;
  color: number;
}

const FONT = '900 100px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const LINE_HEIGHT = 0.95;
/** Bands are reshuffled this often while disturbed: jumpy, but well below a strobe. */
const SHUFFLE_S = 0.09;

/**
 * The text is drawn once per color into offscreen layers. Each frame copies them back in
 * horizontal bands: the two tint layers pulled apart, the text on top. Now and then a burst
 * throws the bands sideways; the pointer does the same to the bands around it.
 */
export const render: CanvasRenderFunction<GlitchTextConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let signature = '';
  let lastTime = performance.now();
  let time = 0;
  let shuffleIn = 0;
  let burst = 0;
  let nextBurst = 0.6;
  let bands: Band[] = [];
  let bars: Bar[] = [];
  const box = { x: 0, y: 0, width: 0, height: 0 };
  const pointer = { x: 0, y: 0, active: false, strength: 0 };
  // Tint A, tint B, then the text itself.
  const layers = [0, 1, 2].map(() => document.createElement('canvas'));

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

  /** Breaks the text into the number of lines that lets it be largest. */
  const layout = (measure: CanvasRenderingContext2D) => {
    const text = config.text.trim();
    const spaced = /\s/.test(text);
    const parts = spaced ? text.split(/\s+/) : [...text];
    const joiner = spaced ? ' ' : '';
    const room = clamp(config.textSize, 0.2, 1);
    let best = { size: 0, lines: [] as string[] };
    // A single word stays whole; text without spaces is only broken when it is long, as in Chinese.
    const maxLines = spaced || parts.length > 12 ? Math.min(5, parts.length) : 1;
    for (let count = 1; count <= maxLines; count += 1) {
      const target = measure.measureText(text).width / count;
      const lines: string[] = [];
      let line = '';
      for (const part of parts) {
        const longer = line ? line + joiner + part : part;
        const over = measure.measureText(longer).width - target;
        // Break where the line ends up closest to an even share.
        if (line && lines.length < count - 1 && over > target - measure.measureText(line).width) {
          lines.push(line);
          line = part;
        } else {
          line = longer;
        }
      }
      if (line) lines.push(line);
      const widest = Math.max(1, ...lines.map((item) => measure.measureText(item).width));
      const size = 100 * Math.min((width * room) / widest, (height * 0.75 * room) / (lines.length * 100 * LINE_HEIGHT));
      if (size > best.size) best = { size, lines };
    }
    return best;
  };

  const rebuild = () => {
    const contexts = layers.map((layer) => layer.getContext('2d'));
    const measure = contexts[0];
    if (!measure) return;
    measure.setTransform(1, 0, 0, 1, 0, 0);
    measure.font = FONT;
    const { size, lines } = layout(measure);
    const textWidth = Math.max(1, ...lines.map((line) => (measure.measureText(line).width * size) / 100));
    const pad = size * 0.12;
    box.width = Math.min(width * 1.2, textWidth + pad * 2);
    box.height = lines.length * size * LINE_HEIGHT + pad * 2;
    box.x = (width - box.width) / 2;
    box.y = (height - box.height) / 2;

    const colors = [config.colorA, config.colorB, config.textColor];
    layers.forEach((layer, index) => {
      layer.width = Math.max(1, Math.ceil(box.width * dpr));
      layer.height = Math.max(1, Math.ceil(box.height * dpr));
      const layerCtx = contexts[index];
      if (!layerCtx) return;
      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerCtx.font = FONT.replace('100px', `${size}px`);
      layerCtx.textAlign = 'center';
      layerCtx.textBaseline = 'middle';
      layerCtx.fillStyle = colors[index];
      lines.forEach((line, row) => {
        layerCtx.fillText(line, box.width / 2, pad + (row + 0.54) * size * LINE_HEIGHT);
      });
    });
    shuffle();
  };

  const shuffle = () => {
    bands = [];
    let y = 0;
    while (y < box.height) {
      const bandHeight = Math.min(box.height - y, box.height * randomBetween(0.02, 0.13) + 2);
      // Most bands barely move and a few jump, which reads as tearing rather than shaking.
      const jump = Math.random() < 0.35 ? 1 : 0.15;
      bands.push({ y, height: bandHeight, shift: randomBetween(-1, 1) * jump, split: randomBetween(0.4, 2.2) });
      y += bandHeight;
    }
    bars = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      band: Math.floor(Math.random() * bands.length),
      width: randomBetween(0.02, 0.22),
      offset: Math.random(),
      color: Math.floor(Math.random() * 3),
    }));
  };

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    time += dt;
    dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }
    const next = [width, height, dpr, config.text, config.textSize, config.textColor, config.colorA, config.colorB].join('|');
    if (next !== signature) {
      signature = next;
      rebuild();
    }

    const intensity = clamp(config.intensity, 0, 1);
    const rate = clamp(config.glitchRate, 0, 1.5);
    nextBurst -= dt * rate;
    if (nextBurst <= 0) {
      burst = randomBetween(0.6, 1);
      nextBurst = randomBetween(0.5, 1.5);
    }
    burst = Math.max(0, burst - dt * 2.4);
    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * Math.min(1, dt * 8);
    shuffleIn -= dt;
    if (shuffleIn <= 0) {
      shuffleIn = SHUFFLE_S;
      shuffle();
    }

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    const radius = clamp(config.pointerRadius, 0, 400);
    // Full strength while the pointer is over the text, easing off beside it.
    const beside = Math.max(0, box.x - pointer.x, pointer.x - box.x - box.width);
    const reach = radius > 0 ? pointer.strength * Math.exp(-((beside / Math.max(1, radius)) ** 2)) : 0;
    const disturbance = (y: number) => {
      const distance = (box.y + y - pointer.y) / Math.max(1, radius * 0.6);
      return clamp(burst + reach * Math.exp(-distance * distance), 0, 1) * intensity;
    };

    const split = clamp(config.colorSplit, 0, 24);
    const breathe = 1 + 0.35 * Math.sin(time * 1.7);
    for (const band of bands) {
      const amount = disturbance(band.y + band.height / 2);
      const shift = band.shift * amount * Math.min(box.width * 0.22, 220);
      const apart = split * (breathe + amount * band.split * 3);
      const offsets = [shift - apart, shift + apart, shift];
      // Whole device pixels, so neighbouring bands meet without a seam.
      const top = Math.round(band.y * dpr);
      const rows = Math.min(layers[0].height, Math.round((band.y + band.height) * dpr)) - top;
      if (rows <= 0) continue;
      layers.forEach((layer, index) => {
        ctx.drawImage(layer, 0, top, layer.width, rows, box.x + offsets[index], box.y + top / dpr, layer.width / dpr, rows / dpr);
      });
    }

    // Stray blocks beside the torn bands.
    const barColors = [config.colorA, config.colorB, config.textColor];
    for (const bar of bars) {
      const band = bands[bar.band];
      if (!band) continue;
      const amount = disturbance(band.y);
      if (amount < 0.12) continue;
      ctx.globalAlpha = Math.min(0.85, amount * 1.2);
      ctx.fillStyle = barColors[bar.color];
      ctx.fillRect(
        bar.x * width * 1.2 - width * 0.1,
        box.y + band.y + bar.offset * band.height,
        bar.width * width * (0.3 + amount),
        Math.max(2, band.height * 0.18)
      );
    }
    ctx.globalAlpha = 1;

    const scanlines = clamp(config.scanlines, 0, 1);
    if (scanlines > 0) {
      ctx.fillStyle = config.backgroundColor;
      ctx.globalAlpha = scanlines * 0.7;
      const crawl = (time * 8) % 4;
      for (let y = crawl - 4; y < height; y += 4) ctx.fillRect(0, y, width, 1.5);
      // A wide, faint band rolling down the picture, like a camera filming a screen.
      const rollHeight = height * 0.3;
      const rollY = ((time * 0.12) % 1) * (height + rollHeight) - rollHeight;
      const roll = ctx.createLinearGradient(0, rollY, 0, rollY + rollHeight);
      roll.addColorStop(0, 'rgba(255, 255, 255, 0)');
      roll.addColorStop(0.5, 'rgba(255, 255, 255, 0.09)');
      roll.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = scanlines;
      ctx.fillStyle = roll;
      ctx.fillRect(0, rollY, width, rollHeight);
      ctx.globalAlpha = 1;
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
