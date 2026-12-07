import type { CanvasRenderFunction } from '../../types';
import type { SpiralGalaxyConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

interface Star {
  radius: number;
  angle: number;
  height: number;
  wobble: number;
}

interface Group {
  color: 'core' | 'arm' | 'accent' | 'white';
  alpha: number;
  size: number;
  stars: Star[];
}

/** Gaussian-ish random in roughly [-1, 1], peaked at 0. */
const bell = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

/**
 * A disk of stars laid along logarithmic-looking spiral arms, rotating as one around a
 * glowing core and projected at a tilt. The pointer tilts and rolls the disk.
 */
export const render: CanvasRenderFunction<SpiralGalaxyConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let rotation = 0;
  let lastTime = performance.now();
  let groups: Group[] = [];
  let buildKey = '';
  const view = { tilt: config.tilt, roll: 0 };
  const pointer = { x: 0.5, y: 0.5, active: false };
  const backdrop = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), a: 0.15 + Math.random() * 0.45 }));

  // Stars are grouped by color, brightness and size at build time so each frame
  // draws every group with a single fill style.
  const build = () => {
    const count = clamp(Math.round(config.starCount), 500, 6000);
    const arms = clamp(Math.round(config.arms), 1, 6);
    const twist = clamp(config.twist, 0, 8);
    const spread = clamp(config.spread, 0.1, 1.2);
    const key = `${count}|${arms}|${twist}|${spread}`;
    if (key === buildKey) return;
    buildKey = key;

    const make = (color: Group['color'], alpha: number, size: number): Group => ({ color, alpha, size, stars: [] });
    const core = make('core', 0.75, 1.3);
    const armDim = make('arm', 0.4, 1);
    const armBright = make('arm', 0.9, 1.2);
    const accent = make('accent', 0.85, 1.4);
    const white = make('white', 0.9, 1.6);

    for (let i = 0; i < count; i += 1) {
      const kind = Math.random();
      const inBulge = kind < 0.16;
      // A faint disk of stars between the arms keeps the shape from looking like a drawing.
      const inDisk = !inBulge && kind < 0.36;
      const along = 0.06 + Math.pow(Math.random(), 1.2) * 0.94;
      const radius = inBulge ? Math.abs(bell()) * 0.24 : clamp(along + bell() * 0.07 * spread, 0.03, 1.05);
      const arm = i % arms;
      // Scatter around the arm narrows toward the edge, where arms are crisper.
      const scatter = bell() * spread * (1.1 - along * 0.6);
      const angle =
        inBulge || inDisk ? Math.random() * Math.PI * 2 : (arm / arms) * Math.PI * 2 + along * twist + scatter;
      const star: Star = {
        radius,
        angle,
        height: bell() * 0.05 * (1 - radius),
        wobble: Math.random() * Math.PI * 2,
      };
      const roll = Math.random();
      if (inBulge || radius < 0.12) core.stars.push(star);
      else if (inDisk) armDim.stars.push(star);
      else if (roll < 0.05 && Math.abs(scatter) < spread * 0.25) accent.stars.push(star);
      else if (roll < 0.08) white.stars.push(star);
      else if (roll < 0.45) armBright.stars.push(star);
      else armDim.stars.push(star);
    }
    groups = [armDim, armBright, core, accent, white];
  };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const onMove = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = clamp((clientX - rect.left) / Math.max(1, width), 0, 1);
    pointer.y = clamp((clientY - rect.top) / Math.max(1, height), 0, 1);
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

  build();

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    rotation += dt * 0.12 * clamp(config.speed, 0, 3);
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const influence = pointer.active ? clamp(config.pointerTilt, 0, 1) : 0;
    const targetTilt = clamp(config.tilt + (pointer.y - 0.5) * influence * 0.9, 0, 0.95);
    const targetRoll = (pointer.x - 0.5) * influence * 0.8;
    const ease = Math.min(1, dt * 2.5);
    view.tilt += (targetTilt - view.tilt) * ease;
    view.roll += (targetRoll - view.roll) * ease;

    const cx = width / 2;
    const cy = height / 2;
    const scale = Math.min(width, height) * clamp(config.size, 0.2, 0.8) * 1.15;
    const tiltAngle = view.tilt * Math.PI * 0.5;
    const squash = Math.cos(tiltAngle);
    const lift = Math.sin(tiltAngle);
    const rollCos = Math.cos(view.roll);
    const rollSin = Math.sin(view.roll);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#ffffff';
    backdrop.forEach((star) => {
      ctx.globalAlpha = star.a;
      ctx.fillRect(star.x * width, star.y * height, 1, 1);
    });

    // Core glow, squashed with the disk.
    const coreRgb = hexToRgb(config.coreColor);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(view.roll);
    ctx.scale(1, Math.max(0.12, squash));
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, scale * 0.55);
    glow.addColorStop(0, `rgba(${coreRgb.r}, ${coreRgb.g}, ${coreRgb.b}, 0.85)`);
    glow.addColorStop(0.15, `rgba(${coreRgb.r}, ${coreRgb.g}, ${coreRgb.b}, 0.35)`);
    glow.addColorStop(1, `rgba(${coreRgb.r}, ${coreRgb.g}, ${coreRgb.b}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, scale * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const colors = {
      core: config.coreColor,
      arm: config.armColor,
      accent: config.accentColor,
      white: '#ffffff',
    };
    const time = now * 0.001;
    groups.forEach((group) => {
      ctx.fillStyle = colors[group.color];
      ctx.globalAlpha = group.alpha;
      const size = group.size;
      group.stars.forEach((star) => {
        const angle = star.angle + rotation;
        const r = star.radius + Math.sin(time * 0.6 + star.wobble) * 0.004;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r * squash + star.height * lift;
        const sx = cx + (x * rollCos - y * rollSin) * scale;
        const sy = cy + (x * rollSin + y * rollCos) * scale;
        ctx.fillRect(sx, sy, size, size);
      });
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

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
      build();
    },
  };
};
