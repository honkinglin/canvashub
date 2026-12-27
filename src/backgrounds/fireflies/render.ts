import type { CanvasRenderFunction } from '../../types';
import type { FirefliesConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';
import { hexToRgb, type Rgb } from '../../runtime/color';
import { valueNoise } from '../../runtime/noise';

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0 is far away among the back grass, 1 is close to the viewer. */
  depth: number;
  heading: number;
  turn: number;
  phase: number;
  /** How far off the shared rhythm it would rather be, -0.5 to 0.5. */
  offset: number;
  rate: number;
}

interface Blade {
  /** Position across the screen, 0 to 1. */
  x: number;
  height: number;
  lean: number;
  thickness: number;
}

const SPRITE = 128;
const POINTER_REACH = 260;

/**
 * A meadow at nightfall. Fireflies wander on lazy curves and blink on their own rhythm, nudged by
 * their neighbors until waves of light pass through them. They gather around the pointer.
 */
export const render: CanvasRenderFunction<FirefliesConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let time = 0;
  const flies: Firefly[] = [];
  const pointer = { x: 0, y: 0, active: false };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  // --- Grass ---------------------------------------------------------------------------------
  const makeBlades = (count: number, minHeight: number): Blade[] =>
    Array.from({ length: count }, (_, i) => {
      const x = (i + Math.random()) / count;
      // Grows in clumps rather than as an even hedge.
      const clump = 0.55 + valueNoise(x * 7, count, 3) * 0.75;
      return { x, height: randomBetween(minHeight, 1) * clump, lean: randomBetween(-0.35, 0.35), thickness: randomBetween(0.7, 1.3) };
    });
  const layers = [
    { blades: makeBlades(150, 0.4), scale: 0.78, thickness: 3.2, shade: 0.45, base: 0.3 },
    { blades: makeBlades(90, 0.3), scale: 1, thickness: 5.5, shade: 0, base: 0.16 },
  ];

  const mix = (a: Rgb, b: Rgb, t: number) =>
    `rgb(${Math.round(a.r + (b.r - a.r) * t)}, ${Math.round(a.g + (b.g - a.g) * t)}, ${Math.round(a.b + (b.b - a.b) * t)})`;

  const drawGrass = (layer: (typeof layers)[number]) => {
    const tall = clamp(config.grassHeight, 0, 0.6) * height * layer.scale;
    if (tall < 1) return;
    const wind = clamp(config.wind, 0, 2);
    const scale = clamp(height / 700, 0.5, 1.6);
    ctx.fillStyle = mix(hexToRgb(config.grassColor), hexToRgb(config.horizonColor), layer.shade);
    ctx.beginPath();
    // Solid ground under the blades, so no sky shows between their roots.
    const ground = height - tall * layer.base;
    ctx.moveTo(0, height);
    for (let x = 0; x <= 24; x += 1) ctx.lineTo((x / 24) * width, ground - tall * 0.14 * valueNoise(x * 0.35, layer.thickness, 1));
    ctx.lineTo(width, height);
    for (const blade of layer.blades) {
      const x = blade.x * width;
      const length = tall * blade.height;
      const gust = valueNoise(blade.x * 3 - time * 0.35, layer.thickness, time * 0.12) - 0.4;
      const bend = (blade.lean + wind * (gust * 0.8 + 0.06 * Math.sin(time * 1.7 + blade.x * 40))) * length;
      const half = (layer.thickness * blade.thickness * scale) / 2;
      const tipX = x + bend;
      const tipY = height - length;
      const midX = x + bend * 0.25;
      const midY = height - length * 0.55;
      ctx.moveTo(x - half, height);
      ctx.quadraticCurveTo(midX - half, midY, tipX, tipY);
      ctx.quadraticCurveTo(midX + half, midY, x + half, height);
    }
    ctx.fill();
  };

  // --- Fireflies -----------------------------------------------------------------------------
  const syncCount = () => {
    const count = clamp(Math.round(config.fireflyCount), 5, 300);
    while (flies.length < count) {
      flies.push({
        x: Math.random() * width,
        y: height * randomBetween(0.18, 0.95),
        vx: 0,
        vy: 0,
        depth: Math.random() ** 1.6,
        heading: Math.random() * Math.PI * 2,
        turn: 0,
        phase: Math.random(),
        offset: Math.random() - 0.5,
        rate: randomBetween(0.85, 1.15),
      });
    }
    flies.length = count;
  };

  // The glow is drawn once and stamped, far cheaper than a gradient per firefly.
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE;
  sprite.height = SPRITE;
  const spriteCtx = sprite.getContext('2d');
  let spriteColor = '';
  const updateSprite = () => {
    if (!spriteCtx || spriteColor === config.fireflyColor) return;
    spriteColor = config.fireflyColor;
    const { r, g, b } = hexToRgb(spriteColor);
    const c = SPRITE / 2;
    const glow = spriteCtx.createRadialGradient(c, c, 0, c, c, c);
    glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.75)`);
    glow.addColorStop(0.12, `rgba(${r}, ${g}, ${b}, 0.36)`);
    glow.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 0.11)`);
    glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    spriteCtx.clearRect(0, 0, SPRITE, SPRITE);
    spriteCtx.fillStyle = glow;
    spriteCtx.fillRect(0, 0, SPRITE, SPRITE);
  };

  /** Brightness over one blink: a quick flare, a slower fade, then a dark pause. */
  const flash = (phase: number) => {
    if (phase < 0.12) return phase / 0.12;
    if (phase < 0.6) return (1 - (phase - 0.12) / 0.48) ** 1.7;
    return 0;
  };

  const move = (fly: Firefly, dt: number, speed: number, pull: number) => {
    fly.turn += randomBetween(-1, 1) * dt * 9;
    fly.turn *= 1 - Math.min(1, dt * 1.5);
    fly.heading += fly.turn * dt * 2;
    const pace = (16 + 26 * fly.depth) * speed;
    let tx = Math.cos(fly.heading) * pace;
    let ty = Math.sin(fly.heading) * pace * 0.6;

    // Keep to the air just above the grass; a few stray high up.
    const home = height * (0.62 + 0.2 * fly.depth);
    ty += ((home - fly.y) / height) * 14 * speed;

    if (pull > 0) {
      const dx = pointer.x - fly.x;
      const dy = pointer.y - fly.y;
      const distance = Math.hypot(dx, dy) || 1;
      const reach = POINTER_REACH * (0.7 + pull);
      if (distance < reach) {
        // Circle the pointer at a little distance instead of piling up on it.
        const orbit = 34 + 60 * (1 - fly.depth);
        const inward = clamp((distance - orbit) / 60, -1, 1) * 95 * pull;
        const around = 42 * pull * (fly.rate > 1 ? 1 : -1);
        tx += (dx / distance) * inward - (dy / distance) * around;
        ty += (dy / distance) * inward + (dx / distance) * around;
      }
    }

    const ease = Math.min(1, dt * 2.2);
    fly.vx += (tx - fly.vx) * ease;
    fly.vy += (ty - fly.vy) * ease;
    fly.x += fly.vx * dt;
    fly.y += fly.vy * dt;
    const margin = 40;
    if (fly.x < -margin) fly.x = width + margin;
    else if (fly.x > width + margin) fly.x = -margin;
    fly.y = clamp(fly.y, -margin, height + margin);
  };

  /**
   * Each firefly leans toward a rhythm that sweeps across the field, so light passes over it in waves.
   * Less in step, the wave is longer and looser and some part of the field is always lit.
   */
  const blink = (dt: number) => {
    const sync = clamp(config.sync, 0, 1);
    const beat = clamp(config.blinkSpeed, 0.2, 3) * 0.32;
    const loose = 1 - sync;
    for (const fly of flies) {
      const shared = time * beat - (fly.x / width) * (0.35 + 0.65 * loose) + fly.offset * loose;
      const gap = shared - fly.phase;
      const behind = gap - Math.round(gap);
      const own = beat * (1 + (fly.rate - 1) * loose);
      fly.phase += dt * (own + behind * sync * sync * 2.5);
      fly.phase -= Math.floor(fly.phase);
    }
  };

  const drawFly = (fly: Firefly) => {
    const light = flash(fly.phase);
    const size = clamp(config.fireflySize, 0.4, 3) * (0.45 + fly.depth * 0.9);
    if (light > 0.01) {
      const radius = size * (16 + 30 * clamp(config.glow, 0, 2)) * (0.75 + 0.25 * light);
      ctx.globalAlpha = light * (0.55 + 0.45 * fly.depth);
      ctx.drawImage(sprite, fly.x - radius, fly.y - radius, radius * 2, radius * 2);
    }
    // The body keeps a faint ember between flashes.
    ctx.globalAlpha = 0.12 + 0.88 * light;
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, size * 1.5, 0, Math.PI * 2);
    ctx.fill();
  };

  const onMove = (event: { clientX: number; clientY: number }) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  };
  const onTouch = (event: TouchEvent) => {
    if (event.touches[0]) onMove(event.touches[0]);
  };
  const onLeave = () => {
    pointer.active = false;
  };

  pointerTarget.addEventListener('mousemove', onMove, { passive: true });
  pointerTarget.addEventListener('mouseleave', onLeave);
  pointerTarget.addEventListener('touchstart', onTouch, { passive: true });
  pointerTarget.addEventListener('touchmove', onTouch, { passive: true });
  pointerTarget.addEventListener('touchend', onLeave);

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    time += dt;
    syncCount();
    updateSprite();

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, config.backgroundColor);
    sky.addColorStop(0.35, config.backgroundColor);
    sky.addColorStop(1, config.horizonColor);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const speed = clamp(config.speed, 0.1, 3);
    const pull = pointer.active ? clamp(config.pointerPull, 0, 1) : 0;
    blink(dt);
    for (const fly of flies) move(fly, dt, speed, pull);

    const { r, g, b } = hexToRgb(config.fireflyColor);
    // The body is paler than its glow.
    const core = `rgb(${(r + 255) >> 1}, ${(g + 255) >> 1}, ${(b + 255) >> 1})`;
    const drawFlies = (from: number, to: number) => {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = core;
      for (const fly of flies) if (fly.depth >= from && fly.depth < to) drawFly(fly);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    // Back to front, so distant fireflies slip behind the grass.
    drawFlies(0, 0.15);
    drawGrass(layers[0]);
    drawFlies(0.15, 0.5);
    drawGrass(layers[1]);
    drawFlies(0.5, 2);

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
      pointerTarget.removeEventListener('mousemove', onMove);
      pointerTarget.removeEventListener('mouseleave', onLeave);
      pointerTarget.removeEventListener('touchstart', onTouch);
      pointerTarget.removeEventListener('touchmove', onTouch);
      pointerTarget.removeEventListener('touchend', onLeave);
    },
    updateConfig: (newConfig) => {
      config = { ...newConfig };
    },
  };
};
