/** How long an effect runs unseen before its frame is kept as a still. */
const WARMUP_MS = 700;

/**
 * For a still frame: hides the canvas while the effect runs for a moment (so particles, trails
 * and fades build up), then shows it and calls `done`, which should stop the effect and leave
 * its last frame on the canvas. Returns a function that cancels the wait.
 */
export function afterWarmup(canvas: HTMLCanvasElement, done: () => void, duration = WARMUP_MS) {
  const opacity = canvas.style.opacity;
  canvas.style.opacity = '0';
  let start = 0;
  let id = requestAnimationFrame(function tick(now) {
    if (!start) start = now;
    if (now - start < duration) {
      id = requestAnimationFrame(tick);
      return;
    }
    canvas.style.opacity = opacity;
    done();
  });
  return () => {
    cancelAnimationFrame(id);
    canvas.style.opacity = opacity;
  };
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
