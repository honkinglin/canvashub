import type { CanvasRenderFunction } from '../../types';
import type { FlowFieldConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { fbm } from '../../runtime/noise';

interface Particle {
  x: number;
  y: number;
  life: number;
}

/** Strokes are batched into this many color steps between color A and color B. */
const BUCKETS = 8;

/**
 * Particles follow the angle of an animated noise field, each frame drawing the short
 * segment it travelled; a translucent fill fades older segments into silky trails.
 * Near the pointer a tangential push turns the current into a whirlpool.
 */
export const render: CanvasRenderFunction<FlowFieldConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let sizeKey = '';
  let time = Math.random() * 100;
  let lastTime = performance.now();
  const particles: Particle[] = [];
  const pointer = { x: 0, y: 0, active: false };
  const buckets: number[][] = Array.from({ length: BUCKETS }, () => []);

  const spawn = (particle: Particle) => {
    particle.x = Math.random() * width;
    particle.y = Math.random() * height;
    particle.life = 2 + Math.random() * 6;
  };

  const syncParticles = () => {
    const count = clamp(Math.round(config.particleCount), 100, 3000);
    while (particles.length < count) {
      const particle = { x: 0, y: 0, life: 0 };
      spawn(particle);
      particles.push(particle);
    }
    particles.length = count;
  };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const resetCanvas = () => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);
    particles.forEach(spawn);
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

  syncParticles();

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    const frameScale = dt * 60;
    lastTime = now;
    time += dt * 0.08 * clamp(config.speed, 0.2, 3);
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }
    const key = `${Math.round(width)}x${Math.round(height)}`;
    if (key !== sizeKey) {
      sizeKey = key;
      resetCanvas();
    }

    const bg = hexToRgb(config.backgroundColor);
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(${bg.r}, ${bg.g}, ${bg.b}, ${1 - Math.pow(1 - clamp(config.trail, 0.01, 0.3), frameScale)})`;
    ctx.fillRect(0, 0, width, height);

    const step = clamp(config.speed, 0.2, 3) * 1.4 * frameScale;
    // Noise coordinates relative to the larger side, so the pattern keeps its look at any size.
    const scale = (clamp(config.noiseScale, 0.3, 3) * 3) / Math.max(width, height);
    const turns = clamp(config.turbulence, 0.2, 3) * Math.PI * 4;
    const radius = clamp(config.pointerRadius, 40, 400);
    const swirl = pointer.active ? clamp(config.swirl, 0, 2) : 0;

    buckets.forEach((bucket) => (bucket.length = 0));

    particles.forEach((particle) => {
      particle.life -= dt;
      const angle = fbm(particle.x * scale, particle.y * scale, time) * turns;
      let vx = Math.cos(angle) * step;
      let vy = Math.sin(angle) * step;

      if (swirl > 0) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < radius && distance > 1) {
          const force = (1 - distance / radius) ** 2 * swirl * step * 2.5;
          vx += (-dy / distance) * force - (dx / distance) * force * 0.25;
          vy += (dx / distance) * force - (dy / distance) * force * 0.25;
        }
      }

      const nx = particle.x + vx;
      const ny = particle.y + vy;
      if (particle.life <= 0 || nx < 0 || nx > width || ny < 0 || ny > height) {
        spawn(particle);
        return;
      }

      // Color follows a diagonal gradient across the screen.
      const t = clamp((nx / width) * 0.6 + (ny / height) * 0.4, 0, 0.999);
      buckets[Math.floor(t * BUCKETS)].push(particle.x, particle.y, nx, ny);
      particle.x = nx;
      particle.y = ny;
    });

    const a = hexToRgb(config.colorA);
    const b = hexToRgb(config.colorB);
    ctx.lineWidth = clamp(config.lineWidth, 0.5, 3);
    ctx.lineCap = 'round';
    ctx.globalAlpha = clamp(config.lineOpacity, 0.1, 1);
    buckets.forEach((segments, index) => {
      if (segments.length === 0) return;
      const t = index / (BUCKETS - 1);
      ctx.strokeStyle = `rgb(${Math.round(a.r + (b.r - a.r) * t)}, ${Math.round(a.g + (b.g - a.g) * t)}, ${Math.round(a.b + (b.b - a.b) * t)})`;
      ctx.beginPath();
      for (let i = 0; i < segments.length; i += 4) {
        ctx.moveTo(segments[i], segments[i + 1]);
        ctx.lineTo(segments[i + 2], segments[i + 3]);
      }
      ctx.stroke();
    });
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
      const previous = config;
      config = { ...newConfig };
      syncParticles();
      if (previous.backgroundColor !== config.backgroundColor) resetCanvas();
    },
  };
};
