import type { EffectInteraction } from '../types';

const MOVE_INTERVAL_MS = 33;
const CLICK_INTERVAL_MS = 1300;

/**
 * Drives an interactive effect with a simulated pointer so gallery thumbnails show
 * what the effect does without waiting for the visitor to hover or click.
 *
 * Events go to `target` (the effect's `pointerTarget`), never to the page, so other cards
 * never see them. Positions are picked on the visible canvas and multiplied by `scale`
 * to match a canvas that renders a larger scene and is shrunk with a CSS transform.
 */
export function startAutoplay(
  canvas: HTMLCanvasElement,
  interaction: EffectInteraction,
  target: EventTarget,
  scale = 1
) {
  if (interaction === 'none') {
    return { pause: () => {}, resume: () => {}, stop: () => {} };
  }

  let paused = false;
  let phase = Math.random() * Math.PI * 2;
  let lastX = 0;
  let lastY = 0;

  const fire = (type: string, x: number, y: number) => {
    const rect = canvas.getBoundingClientRect();
    target.dispatchEvent(
      new MouseEvent(type, { clientX: rect.left + x * scale, clientY: rect.top + y * scale, cancelable: true })
    );
  };

  const move = () => {
    if (paused) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (width < 2 || height < 2) return;
    phase += 0.035;
    // A slow Lissajous loop that covers most of the canvas.
    lastX = width * (0.5 + 0.34 * Math.sin(phase * 1.3));
    lastY = height * (0.5 + 0.3 * Math.sin(phase * 0.9 + 1.2));
    fire('mousemove', lastX, lastY);
  };

  const click = () => {
    if (paused) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (width < 2 || height < 2) return;
    const x = width * (0.2 + Math.random() * 0.6);
    const y = height * (0.2 + Math.random() * 0.5);
    fire('mousemove', x, y);
    fire('mousedown', x, y);
    fire('mouseup', x, y);
    fire('click', x, y);
  };

  const resume = () => {
    paused = false;
    fire('mouseenter', lastX, lastY);
  };

  const pause = () => {
    paused = true;
  };

  const moveTimer = window.setInterval(move, MOVE_INTERVAL_MS);
  const clickTimer = interaction === 'click' ? window.setInterval(click, CLICK_INTERVAL_MS) : 0;
  resume();
  if (interaction === 'click') window.setTimeout(click, 250);

  return {
    pause,
    resume,
    stop: () => {
      window.clearInterval(moveTimer);
      if (clickTimer) window.clearInterval(clickTimer);
    },
  };
}
