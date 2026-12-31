import type { CanvasRenderFunction } from '../../types';
import type { DandelionDriftConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';
import { valueNoise } from '../../runtime/noise';

interface Seed {
  x: number;
  y: number;
  /** Speed the pointer's gust left it with. */
  gustX: number;
  gustY: number;
  /** 0 is far away, 1 is close. */
  depth: number;
  tilt: number;
  /** The way it hangs when the air is still. */
  lean: number;
  phase: number;
  shape: number;
}

const SPRITE_W = 160;
const SPRITE_H = 200;
const SHAPES = 3;
/** Where the hairs meet the stalk in a sprite, and what a seed turns around. */
const CROWN_Y = 84;
const GUST_REACH = 190;

/** Dandelion seeds on a light wind, each hanging from its tuft of hairs; moving the pointer stirs up a gust. */
export const render: CanvasRenderFunction<DandelionDriftConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let time = Math.random() * 100;
  const seeds: Seed[] = [];
  const pointer = { x: 0, y: 0, vx: 0, vy: 0, at: 0 };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    // Spread the seeds over the new size, or they would stay where a smaller canvas had them.
    if (width > 1 && height > 1 && (w !== width || h !== height)) {
      for (const seed of seeds) {
        seed.x *= w / width;
        seed.y *= h / height;
      }
    }
    width = w;
    height = h;
  };

  const syncCount = () => {
    const count = clamp(Math.round(config.seedCount), 3, 150);
    while (seeds.length < count) {
      seeds.push({
        x: Math.random() * width,
        y: Math.random() * height,
        gustX: 0,
        gustY: 0,
        depth: Math.random() ** 2,
        tilt: 0,
        lean: randomBetween(-0.5, 0.5),
        phase: Math.random() * Math.PI * 2,
        shape: seeds.length % SHAPES,
      });
    }
    seeds.length = count;
    // Far ones first, so close seeds pass in front.
    seeds.sort((a, b) => a.depth - b.depth);
  };

  // --- Seeds ---------------------------------------------------------------------------------
  const hairs = Array.from({ length: SHAPES }, () =>
    Array.from({ length: 34 }, (_, i) => ({
      angle: -Math.PI / 2 + ((i + randomBetween(0.1, 0.9)) / 34 - 0.5) * Math.PI * 0.86,
      length: randomBetween(0.72, 1),
      bend: randomBetween(-0.12, 0.12),
    }))
  );
  const sprites = hairs.map(() => document.createElement('canvas'));
  let spriteKey = '';
  const updateSprites = () => {
    const key = config.tuftColor + config.seedColor;
    if (key === spriteKey) return;
    spriteKey = key;
    const tuft = hexToRgb(config.tuftColor);
    const at = (alpha: number) => `rgba(${tuft.r}, ${tuft.g}, ${tuft.b}, ${alpha})`;
    sprites.forEach((sprite, shape) => {
      sprite.width = SPRITE_W;
      sprite.height = SPRITE_H;
      const s = sprite.getContext('2d');
      if (!s) return;
      const cx = SPRITE_W / 2;
      s.lineCap = 'round';
      // A breath of haze between the hairs, as light catches the finest ones.
      const haze = s.createRadialGradient(cx, CROWN_Y - 32, 0, cx, CROWN_Y - 32, 50);
      haze.addColorStop(0, at(0.2));
      haze.addColorStop(0.5, at(0.09));
      haze.addColorStop(1, at(0));
      s.fillStyle = haze;
      s.fillRect(0, 0, SPRITE_W, CROWN_Y + 48);
      for (const hair of hairs[shape]) {
        const length = 70 * hair.length;
        const tipX = cx + Math.cos(hair.angle) * length;
        const tipY = CROWN_Y + Math.sin(hair.angle) * length;
        const middle = hair.angle + hair.bend;
        s.strokeStyle = at(0.62);
        s.lineWidth = 1.3;
        s.beginPath();
        s.moveTo(cx, CROWN_Y);
        s.quadraticCurveTo(cx + Math.cos(middle) * length * 0.55, CROWN_Y + Math.sin(middle) * length * 0.55, tipX, tipY);
        // Each hair ends in a tiny split.
        for (const side of [-0.5, 0.5]) {
          s.moveTo(tipX, tipY);
          s.lineTo(tipX + Math.cos(hair.angle + side) * 6, tipY + Math.sin(hair.angle + side) * 6);
        }
        s.stroke();
      }
      s.strokeStyle = at(0.85);
      s.lineWidth = 1.8;
      s.beginPath();
      s.moveTo(cx, CROWN_Y);
      s.quadraticCurveTo(cx + 3, CROWN_Y + 44, cx, CROWN_Y + 84);
      s.stroke();
      s.fillStyle = config.seedColor;
      s.beginPath();
      s.moveTo(cx, CROWN_Y + 80);
      s.quadraticCurveTo(cx + 6.5, CROWN_Y + 94, cx, CROWN_Y + 113);
      s.quadraticCurveTo(cx - 6.5, CROWN_Y + 94, cx, CROWN_Y + 80);
      s.fill();
    });
  };

  // --- Pointer -------------------------------------------------------------------------------
  const onMove = (event: { clientX: number; clientY: number }) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const now = performance.now();
    const elapsed = (now - pointer.at) / 1000;
    // After a pause the pointer may be anywhere, so only the next move has a speed.
    if (elapsed < 0.15) {
      const blend = 0.4;
      pointer.vx += ((x - pointer.x) / Math.max(0.008, elapsed) - pointer.vx) * blend;
      pointer.vy += ((y - pointer.y) / Math.max(0.008, elapsed) - pointer.vy) * blend;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.at = now;
  };
  const onTouch = (event: TouchEvent) => {
    if (event.touches[0]) onMove(event.touches[0]);
  };
  pointerTarget.addEventListener('mousemove', onMove, { passive: true });
  pointerTarget.addEventListener('touchstart', onTouch, { passive: true });
  pointerTarget.addEventListener('touchmove', onTouch, { passive: true });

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

    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, config.backgroundColor);
    sky.addColorStop(0.3, config.backgroundColor);
    sky.addColorStop(1, config.horizonColor);
    ctx.globalAlpha = 1;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const fade = Math.exp(-dt * 5);
    pointer.vx *= fade;
    pointer.vy *= fade;
    const push = clamp(config.gust, 0, 1);
    const pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
    const limit = pointerSpeed > 900 ? 900 / pointerSpeed : 1;
    const wind = clamp(config.wind, -2, 2);
    const sway = clamp(config.sway, 0, 1);
    const scale = clamp(config.seedSize, 0.3, 3) * clamp(Math.min(width, height) / 800, 0.6, 1.3);
    const slow = Math.exp(-dt * 0.9);

    for (const seed of seeds) {
      const pace = 0.35 + 0.65 * seed.depth;
      if (push > 0 && pointerSpeed > 20) {
        const distance = Math.hypot(seed.x - pointer.x, seed.y - pointer.y);
        if (distance < GUST_REACH) {
          const hold = (1 - distance / GUST_REACH) ** 2 * push * pace * Math.min(1, dt * 7);
          seed.gustX += pointer.vx * limit * hold;
          seed.gustY += (pointer.vy * limit - pointerSpeed * limit * 0.25) * hold;
        }
      }
      seed.gustX *= slow;
      seed.gustY *= slow;

      // Lulls and puffs travel across the field, so seeds nearby rise and sink together.
      const puff = valueNoise(seed.x / 520 - time * 0.12, seed.y / 520, time * 0.09) - 0.5;
      const lift = valueNoise(seed.x / 380 + 40, seed.y / 380 - time * 0.05, time * 0.13) - 0.5;
      const vx = (wind * 26 + puff * 44) * pace * speed + seed.gustX;
      const vy = (5 + lift * 42) * pace * speed + seed.gustY;
      seed.x += vx * dt;
      seed.y += vy * dt;

      const size = scale * (0.12 + 0.62 * seed.depth);
      const margin = SPRITE_H * size;
      if (seed.x < -margin) seed.x = width + margin;
      else if (seed.x > width + margin) seed.x = -margin;
      if (seed.y < -margin) seed.y = height + margin;
      else if (seed.y > height + margin) seed.y = -margin;

      // The tuft catches the wind first and the seed trails behind it.
      const target = seed.lean + clamp(vx * 0.009, -0.9, 0.9) + sway * 0.24 * Math.sin(time * 0.9 + seed.phase);
      seed.tilt += (target - seed.tilt) * Math.min(1, dt * 2.4);
      const cos = Math.cos(seed.tilt) * size;
      const sin = Math.sin(seed.tilt) * size;
      ctx.save();
      ctx.transform(cos, sin, -sin, cos, seed.x, seed.y);
      ctx.globalAlpha = 0.3 + 0.65 * seed.depth ** 0.7;
      ctx.drawImage(sprites[seed.shape], -SPRITE_W / 2, -CROWN_Y);
      ctx.restore();
    }

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
      pointerTarget.removeEventListener('mousemove', onMove);
      pointerTarget.removeEventListener('touchstart', onTouch);
      pointerTarget.removeEventListener('touchmove', onTouch);
    },
    updateConfig: (newConfig) => {
      config = { ...newConfig };
    },
  };
};
