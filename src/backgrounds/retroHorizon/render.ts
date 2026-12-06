import type { CanvasRenderFunction } from '../../types';
import type { RetroHorizonConfig } from './types';
import { clamp } from '../../runtime/math';
import { hexToRgb } from '../../runtime/color';

const FAR_DEPTH = 48;

/**
 * A perspective grid floor scrolling toward the viewer under a striped sun.
 * Depth z maps to screen y as horizon + floorHeight / z; the pointer slides the camera sideways.
 */
export const render: CanvasRenderFunction<RetroHorizonConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let travel = 0;
  let clock = 0;
  let cameraX = 0;
  let lastTime = performance.now();
  const pointer = { x: 0.5, active: false };

  const updateSize = () => {
    const dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const onMove = (clientX: number) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = clamp((clientX - rect.left) / Math.max(1, width), 0, 1);
    pointer.active = true;
  };
  const onMouseMove = (event: MouseEvent) => onMove(event.clientX);
  const onTouchMove = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) onMove(touch.clientX);
  };
  const onLeave = () => {
    pointer.active = false;
  };

  pointerTarget.addEventListener('mousemove', onMouseMove, { passive: true });
  pointerTarget.addEventListener('touchmove', onTouchMove, { passive: true });
  pointerTarget.addEventListener('mouseleave', onLeave);
  pointerTarget.addEventListener('touchend', onLeave);

  const drawSun = (cx: number, horizonY: number) => {
    const radius = Math.min(width, height) * clamp(config.sunSize, 0.05, 0.4);
    const cy = horizonY - radius * 0.35;
    const top = hexToRgb(config.sunTopColor);
    const bottom = hexToRgb(config.sunBottomColor);

    ctx.save();
    // Halo
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 2.4);
    halo.addColorStop(0, `rgba(${bottom.r}, ${bottom.g}, ${bottom.b}, 0.35)`);
    halo.addColorStop(1, `rgba(${bottom.r}, ${bottom.g}, ${bottom.b}, 0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(cx - radius * 2.4, cy - radius * 2.4, radius * 4.8, radius * 4.8);

    // Disc, clipped to the sky and to its circle, filled as slices separated by gaps
    // that widen toward the bottom.
    ctx.beginPath();
    ctx.rect(0, 0, width, horizonY);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    const fill = ctx.createLinearGradient(0, cy - radius, 0, cy + radius);
    fill.addColorStop(0, `rgb(${top.r}, ${top.g}, ${top.b})`);
    fill.addColorStop(1, `rgb(${bottom.r}, ${bottom.g}, ${bottom.b})`);
    ctx.fillStyle = fill;
    // Spread the gaps over the visible lower part of the disc (from just above its centre
    // down to the horizon), each one thicker than the last.
    const bands = 6;
    const stripeStart = cy - radius * 0.1;
    const stripeEnd = Math.min(cy + radius, horizonY);
    let sliceTop = cy - radius;
    for (let i = 0; i < bands; i += 1) {
      const t = i / bands;
      const gapTop = stripeStart + (stripeEnd - stripeStart) * t;
      ctx.fillRect(cx - radius, sliceTop, radius * 2, gapTop - sliceTop);
      sliceTop = gapTop + radius * (0.015 + 0.055 * t);
    }
    ctx.fillRect(cx - radius, sliceTop, radius * 2, cy + radius - sliceTop);
    ctx.restore();
  };

  const draw = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    clock += dt;
    travel = (travel + dt * clamp(config.speed, 0, 4) * 1.2) % 1;
    updateSize();

    if (width <= 1 || height <= 1) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const horizonY = height * clamp(config.horizon, 0.3, 0.8);
    const floorHeight = height - horizonY;
    const cx = width / 2;
    const spacing = clamp(config.gridScale, 24, 160);
    const parallax = clamp(config.parallax, 0, 1);
    const targetCamera = pointer.active ? (pointer.x - 0.5) * 2 : Math.sin(clock * 0.15) * 0.6;
    cameraX += (targetCamera * parallax * 3 - cameraX) * Math.min(1, dt * 2);

    // Sky
    const sky = hexToRgb(config.skyColor);
    const skyGradient = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGradient.addColorStop(0, config.backgroundColor);
    skyGradient.addColorStop(1, `rgb(${sky.r}, ${sky.g}, ${sky.b})`);
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, width, horizonY);
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, horizonY, width, floorHeight);

    if (config.showSun) drawSun(cx - cameraX * spacing * 0.15, horizonY);

    // Grid
    const grid = hexToRgb(config.gridColor);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, width, floorHeight);
    ctx.clip();
    ctx.strokeStyle = `rgb(${grid.r}, ${grid.g}, ${grid.b})`;
    ctx.lineWidth = clamp(config.lineWidth, 0.5, 3);
    ctx.shadowColor = `rgb(${grid.r}, ${grid.g}, ${grid.b})`;
    ctx.shadowBlur = clamp(config.glow, 0, 30);
    ctx.beginPath();

    // Rows: evenly spaced in depth, so they bunch up toward the horizon.
    for (let n = 0; n < FAR_DEPTH; n += 1) {
      const z = 1 + n - travel;
      if (z < 0.2) continue;
      const y = horizonY + floorHeight / z;
      if (y - horizonY < 1.2) break;
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }

    // Columns: world x = k, projected from the bottom edge (z = 1) to the far plane.
    const span = Math.ceil(width / spacing) * 3 + Math.ceil(Math.abs(cameraX)) + 2;
    for (let k = -span; k <= span; k += 1) {
      const offset = (k - cameraX) * spacing;
      ctx.moveTo(cx + offset, height);
      ctx.lineTo(cx + offset / FAR_DEPTH, horizonY + floorHeight / FAR_DEPTH);
    }
    ctx.stroke();
    ctx.restore();

    // Haze that hides the densest rows and blends floor into sky.
    const haze = ctx.createLinearGradient(0, horizonY, 0, horizonY + floorHeight * 0.35);
    haze.addColorStop(0, `rgba(${sky.r}, ${sky.g}, ${sky.b}, 0.95)`);
    haze.addColorStop(1, `rgba(${sky.r}, ${sky.g}, ${sky.b}, 0)`);
    ctx.fillStyle = haze;
    ctx.fillRect(0, horizonY, width, floorHeight * 0.35);

    // Horizon line
    ctx.fillStyle = `rgba(${grid.r}, ${grid.g}, ${grid.b}, 0.9)`;
    ctx.fillRect(0, horizonY - 0.5, width, 1.5);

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
