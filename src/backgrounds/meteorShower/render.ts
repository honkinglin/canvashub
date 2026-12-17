import type { CanvasRenderFunction } from '../../types';
import type { MeteorShowerConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

interface Meteor {
  x: number;
  y: number;
  speed: number;
  age: number;
  life: number;
  delay: number;
  width: number;
  tail: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  rate: number;
  base: number;
}

/**
 * A night sky with meteors streaking across it at a shared angle, each burning bright and fading.
 * A click or tap sends a burst of meteors through that point.
 */
export const render: CanvasRenderFunction<MeteorShowerConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let lastTime = performance.now();
  let meteors: Meteor[] = [];
  const stars: Star[] = [];

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const syncStars = () => {
    const count = clamp(Math.round(config.starCount), 0, 1000);
    while (stars.length < count) {
      const near = Math.random() ** 3;
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: 0.5 + near * 1.6,
        phase: Math.random() * Math.PI * 2,
        rate: 0.5 + Math.random() * 2,
        base: 0.3 + near * 0.7,
      });
    }
    stars.length = count;
  };

  const direction = () => {
    const angle = (clamp(config.angle, 5, 85) * Math.PI) / 180;
    return { dx: -Math.cos(angle), dy: Math.sin(angle) };
  };

  const makeMeteor = (x: number, y: number, delay = 0): Meteor => ({
    x,
    y,
    speed: randomBetween(650, 1100),
    age: 0,
    life: randomBetween(0.7, 1.5),
    delay,
    width: randomBetween(1.1, 2.4),
    tail: randomBetween(0.7, 1.2),
  });

  // Ambient meteors start somewhere along the top or right edge, a little way into the sky.
  const spawnAmbient = () => {
    const along = Math.random() * (width + height);
    const x = along < width ? along + width * 0.15 : width + 20;
    const y = along < width ? randomBetween(-20, height * 0.25) : (along - width) * 0.7;
    meteors.push(makeMeteor(x, y));
  };

  const burst = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { dx, dy } = direction();
    const count = clamp(Math.round(config.clickBurst), 1, 20);
    for (let i = 0; i < count; i += 1) {
      // Start a short way back along the path so each streak crosses near the click.
      const back = randomBetween(60, 200);
      const side = randomBetween(-90, 90);
      meteors.push(makeMeteor(px - dx * back - dy * side, py - dy * back + dx * side, i * randomBetween(0.03, 0.09)));
    }
  };

  // A tap fires touchstart and then a click; the click right after a touch is skipped.
  let lastTouch = -Infinity;
  const onClick = (event: MouseEvent) => {
    if (performance.now() - lastTouch < 600) return;
    burst(event.clientX, event.clientY);
  };
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch) return;
    lastTouch = performance.now();
    burst(touch.clientX, touch.clientY);
  };

  pointerTarget.addEventListener('click', onClick);
  pointerTarget.addEventListener('touchstart', onTouchStart, { passive: true });

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSize();
    syncStars();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    // Sky, brightening a little toward the horizon.
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, config.backgroundColor);
    sky.addColorStop(0.55, config.backgroundColor);
    sky.addColorStop(1, config.skyGlowColor);
    ctx.globalAlpha = 1;
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const star = hexToRgb(config.starColor);
    const twinkle = clamp(config.twinkle, 0, 1);
    ctx.fillStyle = `rgb(${star.r}, ${star.g}, ${star.b})`;
    for (const s of stars) {
      ctx.globalAlpha = s.base * (1 - twinkle * 0.5 * (1 + Math.sin(now * 0.001 * s.rate + s.phase)));
      ctx.fillRect(s.x * width - s.size / 2, s.y * height - s.size / 2, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    const frequency = clamp(config.frequency, 0, 8);
    if (Math.random() < frequency * dt) spawnAmbient();

    const speed = clamp(config.speed, 0.2, 3);
    const tailLength = clamp(config.tailLength, 40, 600);
    const { dx, dy } = direction();
    const meteor = hexToRgb(config.meteorColor);
    const color = (alpha: number) => `rgba(${meteor.r}, ${meteor.g}, ${meteor.b}, ${alpha})`;

    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'lighter';
    for (const m of meteors) {
      if (m.delay > 0) {
        m.delay -= dt;
        continue;
      }
      m.age += dt * speed;
      m.x += dx * m.speed * speed * dt;
      m.y += dy * m.speed * speed * dt;
      const progress = m.age / m.life;
      if (progress >= 1) continue;
      // Burns in fast, fades out slowly; the tail grows as it goes.
      const brightness = Math.sin(Math.PI * Math.min(1, progress ** 0.7));
      const tail = tailLength * m.tail * Math.min(1, progress * 3);
      const tx = m.x - dx * tail;
      const ty = m.y - dy * tail;
      const gradient = ctx.createLinearGradient(m.x, m.y, tx, ty);
      gradient.addColorStop(0, color(0.95 * brightness));
      gradient.addColorStop(0.25, color(0.45 * brightness));
      gradient.addColorStop(1, color(0));
      ctx.strokeStyle = gradient;
      ctx.lineWidth = m.width;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      const halo = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.width * 5);
      halo.addColorStop(0, color(0.8 * brightness));
      halo.addColorStop(1, color(0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.width * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    meteors = meteors.filter((m) => m.age < m.life);

    animationId = requestAnimationFrame(draw);
  };

  animationId = requestAnimationFrame(draw);

  return {
    cleanup: () => {
      cancelAnimationFrame(animationId);
      pointerTarget.removeEventListener('click', onClick);
      pointerTarget.removeEventListener('touchstart', onTouchStart);
    },
    updateConfig: (newConfig) => {
      config = { ...newConfig };
    },
  };
};
