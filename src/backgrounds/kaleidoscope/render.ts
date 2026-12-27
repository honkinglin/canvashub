import type { CanvasRenderFunction } from '../../types';
import type { KaleidoscopeConfig } from './types';
import { clamp, randomBetween } from '../../runtime/math';

interface Piece {
  /** Number of corners; 0 is a circle and 1 a ring. */
  corners: number;
  color: number;
  /** Distance from the center, 0 to 1, and how it swings. */
  reach: number;
  swing: number;
  swingRate: number;
  /** Where it sits across the wedge, and how fast it slides from mirror to mirror. */
  across: number;
  slide: number;
  size: number;
  stretch: number;
  spin: number;
  angle: number;
}

/** Extra pixels around the wedge, so its edges are never blended with nothing. */
const PAD = 2;
const CORNERS = [3, 4, 3, 4, 6, 0, 3, 4, 1, 5];

/**
 * Pieces of colored glass tumble in a narrow wedge, and mirrors repeat it around the center.
 * The wedge is drawn once per frame and stamped, so more mirrors cost very little.
 * Moving the pointer sideways turns the tube; moving it up or down shifts the glass in and out.
 */
export const render: CanvasRenderFunction<KaleidoscopeConfig> = (canvas, ctx, initialConfig, options) => {
  const pointerTarget = (options?.pointerTarget ?? canvas) as HTMLCanvasElement;
  let config = { ...initialConfig };
  let animationId = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let lastTime = performance.now();
  let time = Math.random() * 100;
  let turn = Math.random() * Math.PI;
  const pieces: Piece[] = [];
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const wedge = document.createElement('canvas');
  const wedgeCtx = wedge.getContext('2d');

  const updateSize = () => {
    dpr = (options?.pixelRatio ?? window.devicePixelRatio) || 1;
    width = canvas.width / dpr;
    height = canvas.height / dpr;
  };

  const syncPieces = () => {
    const count = clamp(Math.round(config.shapeCount), 4, 60);
    while (pieces.length < count) {
      const i = pieces.length;
      pieces.push({
        corners: CORNERS[i % CORNERS.length],
        color: i % 4,
        // Steps of the golden ratio spread the pieces evenly however many there are.
        reach: ((i * 0.618034 + 0.1) % 1) ** 0.8,
        swing: randomBetween(0.04, 0.12),
        swingRate: randomBetween(0.12, 0.3),
        across: Math.random() * 2,
        slide: randomBetween(0.04, 0.11) * (i % 2 ? 1 : -1),
        size: randomBetween(0.6, 1.4),
        stretch: randomBetween(0.55, 1),
        spin: randomBetween(0.1, 0.35) * (Math.random() < 0.5 ? 1 : -1),
        angle: Math.random() * Math.PI * 2,
      });
    }
    pieces.length = count;
  };

  const trace = (target: CanvasRenderingContext2D, piece: Piece, size: number) => {
    target.beginPath();
    if (piece.corners < 2) {
      target.arc(0, 0, size * 0.8, 0, Math.PI * 2);
      if (piece.corners === 1) target.arc(0, 0, size * 0.5, 0, Math.PI * 2, true);
      return;
    }
    for (let i = 0; i < piece.corners; i += 1) {
      const angle = (i / piece.corners) * Math.PI * 2;
      const x = Math.cos(angle) * size;
      const y = Math.sin(angle) * size * piece.stretch;
      if (i) target.lineTo(x, y);
      else target.moveTo(x, y);
    }
    target.closePath();
  };

  /** Draws the glass between angle 0 and `half`, with the center of the pattern at the left middle. */
  const drawWedge = (target: CanvasRenderingContext2D, radius: number, half: number) => {
    const colors = [config.colorA, config.colorB, config.colorC, config.colorD];
    const opacity = clamp(config.opacity, 0, 1);
    const line = clamp(config.lineWidth, 0, 5);
    const scale = clamp(config.shapeSize, 0.3, 2.5) * radius * 0.17;
    const pull = pointer.y * clamp(config.pointerTurn, 0, 1) * 0.35;

    target.globalAlpha = 1;
    target.fillStyle = config.backgroundColor;
    target.fillRect(-PAD, -PAD, radius + PAD * 2, wedge.height + PAD * 2);
    target.strokeStyle = config.lineColor;
    target.lineWidth = line;
    target.lineJoin = 'round';

    for (const piece of pieces) {
      const swing = piece.swing * Math.sin(time * piece.swingRate + piece.angle * 3);
      let reach = (piece.reach + swing + pull + 2) % 1;
      // Fades at both ends of its travel, so pieces never pop in or out.
      const fade = clamp(Math.min(reach, 1 - reach) / 0.06, 0, 1);
      reach = reach * 1.02 + 0.02;
      // Sliding back and forth between the two mirrors.
      const across = (piece.across + time * piece.slide + pointer.x * clamp(config.pointerTurn, 0, 1) + 4) % 2;
      const angle = (across > 1 ? 2 - across : across) * half;
      const size = scale * piece.size * (0.35 + reach);
      // A piece can stick out past a mirror; its reflection on the other side covers that part.
      for (const side of [angle, -angle, 2 * half - angle]) {
        target.save();
        target.translate(Math.cos(side) * reach * radius, Math.sin(side) * reach * radius);
        target.rotate((piece.angle + time * piece.spin) * (side === angle ? 1 : -1) + (side === 2 * half - angle ? 2 * half : 0));
        if (side !== angle) target.scale(1, -1);
        trace(target, piece, size);
        target.globalAlpha = opacity * fade;
        target.fillStyle = colors[piece.color];
        target.fill();
        if (line > 0) {
          target.globalAlpha = fade;
          target.stroke();
        }
        target.restore();
      }
    }
  };

  const onMove = (event: { clientX: number; clientY: number }) => {
    const rect = canvas.getBoundingClientRect();
    if (width <= 1) return;
    pointer.targetX = clamp((event.clientX - rect.left) / width, 0, 1) * 2 - 1;
    pointer.targetY = clamp((event.clientY - rect.top) / height, 0, 1) * 2 - 1;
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

    if (width <= 1 || height <= 1 || !wedgeCtx) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    time += dt * clamp(config.speed, 0.1, 3);
    turn += dt * clamp(config.rotation, -2, 2) * 0.12;
    const ease = 1 - Math.exp(-dt * 3);
    pointer.x += (pointer.targetX - pointer.x) * ease;
    pointer.y += (pointer.targetY - pointer.y) * ease;
    syncPieces();

    const mirrors = clamp(Math.round(config.mirrors), 3, 12);
    const half = Math.PI / mirrors;
    const radius = Math.hypot(width, height) / 2;
    // The wedge reaches up to 60 degrees from its lower edge, so it is never taller than this.
    const tall = Math.sin(half) * radius;
    const pixelWidth = Math.ceil((radius + PAD) * dpr);
    const pixelHeight = Math.ceil((tall + PAD * 2) * dpr);
    if (wedge.width !== pixelWidth || wedge.height !== pixelHeight) {
      wedge.width = pixelWidth;
      wedge.height = pixelHeight;
    }
    wedgeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wedgeCtx.translate(0, PAD);
    drawWedge(wedgeCtx, radius, half);

    ctx.globalAlpha = 1;
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);
    // Each copy is cut slightly wide so no seam shows between neighbors.
    const overlap = 0.7 / radius;
    for (let i = 0; i < mirrors * 2; i += 1) {
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(turn + Math.ceil(i / 2) * 2 * half);
      if (i % 2) ctx.scale(1, -1);
      ctx.beginPath();
      ctx.moveTo(-0.7, -0.7);
      ctx.lineTo(Math.cos(-overlap) * radius * 1.3, Math.sin(-overlap) * radius * 1.3 - 0.5);
      ctx.lineTo(Math.cos(half + overlap) * radius * 1.3, Math.sin(half + overlap) * radius * 1.3 + 0.5);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(wedge, 0, -PAD, pixelWidth / dpr, pixelHeight / dpr);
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
