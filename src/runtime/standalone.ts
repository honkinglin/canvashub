import type { CanvasRenderFunction, ConfigRecord } from '../types';

/**
 * Host for exported snippets: plays the role CanvasBackground plays in the app.
 * Keeps the canvas sized to the window (with devicePixelRatio) and starts the effect.
 * Bundled into every generated snippet by plugins/standalone-effect.ts.
 */
export const mountFullscreen = <T extends ConfigRecord>(
  canvas: HTMLCanvasElement,
  render: CanvasRenderFunction<T>,
  config: T
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CanvasHub: 2D context is not available');

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);
  const controller = render(canvas, ctx, config);

  return {
    updateConfig: controller.updateConfig,
    destroy: () => {
      window.removeEventListener('resize', resize);
      controller.cleanup();
    },
  };
};
