import type { CanvasRenderFunction } from '../../types';
import type { RipplePondConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

interface Ripple {
  x: number;
  y: number;
  age: number;
  strength: number;
  rings: number;
}

const MAX_RIPPLES = 90;
/** Distance the pointer travels between two wake ripples. */
const WAKE_SPACING = 34;

/**
 * Concentric rings spreading over still water, flattened into ellipses for a viewing
 * angle and shrunk toward the top of the screen for depth. Raindrops fall on their own;
 * clicks drop bigger stones and a moving pointer leaves a faint wake.
 */
export const render: CanvasRenderFunction<RipplePondConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let rainClock = 0;
  const ripples: Ripple[] = [];
  const pointer = { x: 0, y: 0, has: false, travelled: 0 };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const addRipple = (x: number, y: number, strength: number, extraRings = 0) => {
    if (ripples.length >= MAX_RIPPLES) ripples.shift();
    ripples.push({ x, y, age: 0, strength, rings: clamp(Math.round(config.rings), 1, 6) + extraRings });
  };

  const localPoint = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const onDown = (clientX: number, clientY: number) => {
    const { x, y } = localPoint(clientX, clientY);
    addRipple(x, y, 1.25, 2);
  };

  const onMove = (clientX: number, clientY: number) => {
    const { x, y } = localPoint(clientX, clientY);
    if (pointer.has) pointer.travelled += Math.hypot(x - pointer.x, y - pointer.y);
    pointer.x = x;
    pointer.y = y;
    pointer.has = true;
    if (config.pointerWake && pointer.travelled > WAKE_SPACING) {
      pointer.travelled = 0;
      addRipple(x, y, 0.35);
    }
  };

  const onMouseDown = (event: MouseEvent) => onDown(event.clientX, event.clientY);
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) onDown(touch.clientX, touch.clientY);
  };
  const onMouseMove = (event: MouseEvent) => onMove(event.clientX, event.clientY);
  const onTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) onMove(touch.clientX, touch.clientY);
  };
  const onLeave = () => {
    pointer.has = false;
    pointer.travelled = 0;
  };

  pointerTarget.addEventListener('mousedown', onMouseDown);
  pointerTarget.addEventListener('touchstart', onTouchStart, { passive: true });
  pointerTarget.addEventListener('mousemove', onMouseMove, { passive: true });
  pointerTarget.addEventListener('touchmove', onTouchMove, { passive: true });
  pointerTarget.addEventListener('mouseleave', onLeave);
  pointerTarget.addEventListener('touchend', onLeave);

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    // Rain arrives at random intervals averaging the configured rate.
    const rate = clamp(config.rainRate, 0, 8);
    rainClock -= dt;
    if (rate > 0 && rainClock <= 0) {
      addRipple(Math.random() * width, height * (0.08 + Math.random() * 0.92), 0.55 + Math.random() * 0.45);
      rainClock = (-Math.log(1 - Math.random() * 0.999) / rate) || 0;
    }

    const water = ctx.createLinearGradient(0, 0, 0, height);
    water.addColorStop(0, config.backgroundColor);
    water.addColorStop(1, config.deepColor);
    ctx.globalAlpha = 1;
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, width, height);

    const ring = hexToRgb(config.ringColor);
    const light = hexToRgb(config.highlightColor);
    const speed = clamp(config.rippleSpeed, 0.3, 3) * 60;
    const size = clamp(config.rippleSize, 0.3, 2.5);
    const flatten = clamp(config.perspective, 0.15, 1);
    const lineWidth = clamp(config.lineWidth, 0.5, 3);
    const gap = 13 * size;
    const scaleRef = Math.min(width, height) / 600;

    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const ripple = ripples[i];
      ripple.age += dt;
      // Farther (higher) ripples look smaller.
      const depth = 0.35 + 0.65 * (ripple.y / height);
      const life = (2.2 + ripple.strength * 1.6) * Math.sqrt(size);
      const progress = ripple.age / life;
      if (progress >= 1) {
        ripples.splice(i, 1);
        continue;
      }
      const fade = ripple.strength * (1 - progress) ** 1.6;
      const radius = ripple.age * speed * depth * Math.max(0.6, scaleRef) * (0.7 + ripple.strength * 0.3);

      // Splash at the moment of impact.
      if (ripple.age < 0.18) {
        ctx.globalAlpha = (1 - ripple.age / 0.18) * Math.min(1, ripple.strength);
        ctx.fillStyle = `rgb(${light.r}, ${light.g}, ${light.b})`;
        ctx.beginPath();
        ctx.ellipse(ripple.x, ripple.y, 2.5 * depth, 2.5 * depth * flatten, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let k = 0; k < ripple.rings; k += 1) {
        const r = radius - k * gap * depth;
        if (r <= 0.5) break;
        const alpha = clamp(fade * (1 - k / (ripple.rings + 1)), 0, 1);
        ctx.lineWidth = lineWidth * depth * (1 - k * 0.12);
        ctx.globalAlpha = alpha * 0.75;
        ctx.strokeStyle = `rgb(${ring.r}, ${ring.g}, ${ring.b})`;
        ctx.beginPath();
        ctx.ellipse(ripple.x, ripple.y, r, r * flatten, 0, 0, Math.PI * 2);
        ctx.stroke();
        // A brighter glint on the near side of each ring.
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = `rgb(${light.r}, ${light.g}, ${light.b})`;
        ctx.beginPath();
        ctx.ellipse(ripple.x, ripple.y, r, r * flatten, 0, Math.PI * 0.18, Math.PI * 0.62);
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
      pointerTarget.removeEventListener('mousedown', onMouseDown);
      pointerTarget.removeEventListener('touchstart', onTouchStart);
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
