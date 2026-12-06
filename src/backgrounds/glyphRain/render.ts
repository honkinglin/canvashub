import type { CanvasRenderFunction } from '../../types';
import type { GlyphRainConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

const CHARSETS: Record<string, string> = {
  latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  binary: '01',
  hex: '0123456789ABCDEF',
  katakana: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン',
  symbols: '+-×÷=<>*#%&@$§¤∆◊○●□■△▽☆✦✧',
};

interface Drop {
  y: number;
  speed: number;
  row: number;
  glyph: string;
  active: boolean;
  wait: number;
}

/**
 * Columns of falling characters: each column draws a bright head glyph, recolors the
 * previous one as it moves on, and a translucent fill each frame fades the trail.
 * Glyphs near the pointer take the accent color.
 */
export const render: CanvasRenderFunction<GlyphRainConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let sizeSignature = '';
  let lastTime = performance.now();
  let drops: Drop[] = [];
  const pointer = { x: -9999, y: -9999, active: false };

  const chars = () => CHARSETS[config.charset] ?? CHARSETS.latin;
  const randomGlyph = () => {
    const set = chars();
    return set[Math.floor(Math.random() * set.length)];
  };
  const fontSize = () => clamp(Math.round(config.fontSize), 10, 32);

  const resetDrop = (drop: Drop, scatter: boolean) => {
    drop.y = scatter ? Math.random() * height : -Math.random() * height * 0.5;
    drop.speed = 0.6 + Math.random() * 0.8;
    drop.row = Math.floor(drop.y / fontSize());
    drop.glyph = randomGlyph();
    drop.active = Math.random() < clamp(config.density, 0.1, 1);
    drop.wait = drop.active ? 0 : Math.random() * 3;
  };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const rebuild = () => {
    updateSize();
    const size = fontSize();
    sizeSignature = `${Math.round(width)}x${Math.round(height)}:${size}`;
    const columns = Math.ceil(width / size);
    drops = Array.from({ length: columns }, () => {
      const drop: Drop = { y: 0, speed: 1, row: 0, glyph: '', active: true, wait: 0 };
      resetDrop(drop, true);
      return drop;
    });
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);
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

  rebuild();

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    const frameScale = dt * 60;
    lastTime = now;
    updateSize();

    const size = fontSize();
    if (`${Math.round(width)}x${Math.round(height)}:${size}` !== sizeSignature) rebuild();
    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    // Frame-rate independent fade: the same trail length at 30 or 120 fps.
    const fade = 1 - Math.pow(1 - clamp(config.trail, 0.02, 0.3), frameScale);
    const bg = hexToRgb(config.backgroundColor);
    ctx.fillStyle = `rgba(${bg.r}, ${bg.g}, ${bg.b}, ${fade})`;
    ctx.fillRect(0, 0, width, height);

    ctx.font = `${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const radius = clamp(config.pointerRadius, 0, 300);
    const radiusSq = radius * radius;
    const speed = clamp(config.speed, 0.2, 3);

    drops.forEach((drop, column) => {
      if (!drop.active) {
        drop.wait -= dt;
        if (drop.wait <= 0) resetDrop(drop, false);
        return;
      }

      drop.y += drop.speed * speed * size * 0.35 * frameScale;
      const row = Math.floor(drop.y / size);
      if (row === drop.row) return;

      const x = column * size + size / 2;
      const nearPointer = (y: number) =>
        pointer.active && radius > 0 && (x - pointer.x) ** 2 + (y - pointer.y) ** 2 < radiusSq;

      // Step through every row passed this frame so fast columns leave no gaps:
      // settle the previous head into the body color, then draw a new head below it.
      const steps = Math.min(6, row - drop.row);
      for (let step = 0; step < steps; step += 1) {
        const prevY = drop.row * size;
        ctx.fillStyle = nearPointer(prevY) ? config.accentColor : config.glyphColor;
        ctx.fillText(drop.glyph, x, prevY);

        drop.row += 1;
        drop.glyph = randomGlyph();
        const y = drop.row * size;
        ctx.fillStyle = nearPointer(y) ? config.accentColor : config.headColor;
        ctx.fillText(drop.glyph, x, y);
      }
      drop.row = row;

      if (row * size > height && Math.random() < 0.08) resetDrop(drop, false);
    });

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
      const prev = config;
      config = { ...newConfig };
      if (prev.backgroundColor !== config.backgroundColor || prev.charset !== config.charset) rebuild();
    },
  };
};
